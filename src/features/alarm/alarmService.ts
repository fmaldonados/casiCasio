import AsyncStorage from '@react-native-async-storage/async-storage';

import { AppError, normalizeUnknownError } from '../../core/error/AppError';
import { logger } from '../../core/logging/logger';
import {
  ensureNotificationPermission,
  requestNotificationPermissionIfNeeded,
} from '../../permissions/notificationPermission';
import { cancelScheduledAlarm, scheduleDailyAlarm } from './alarmScheduler';
import { AlarmTimeInput, validateAlarmTime } from './alarmValidation';

const alarmStorageKey = 'app-reloj-casio:alarm';

export const alarmDurationMs = 60_000;
const scheduleAttempts = 3;

export type AlarmSettings = {
  hour: number;
  minute: number;
  enabled: boolean;
  notificationId: string | null;
};

export type AlarmDraft = AlarmTimeInput;

type StorageLike = Pick<typeof AsyncStorage, 'getItem' | 'setItem'>;

type AlarmServiceDeps = {
  storage?: StorageLike;
  requestPermissionIfNeeded?: () => Promise<boolean>;
  ensurePermission?: () => Promise<boolean>;
  scheduleDaily?: (hour: number, minute: number) => Promise<string>;
  cancelScheduled?: (notificationId: string | null) => Promise<void>;
};

export function createDefaultAlarmSettings(): AlarmSettings {
  return {
    hour: 7,
    minute: 0,
    enabled: false,
    notificationId: null,
  };
}

function getDeps(deps?: AlarmServiceDeps) {
  return {
    storage: deps?.storage ?? AsyncStorage,
    requestPermissionIfNeeded: deps?.requestPermissionIfNeeded ?? requestNotificationPermissionIfNeeded,
    ensurePermission: deps?.ensurePermission ?? ensureNotificationPermission,
    scheduleDaily: deps?.scheduleDaily ?? scheduleDailyAlarm,
    cancelScheduled: deps?.cancelScheduled ?? cancelScheduledAlarm,
  };
}

async function persistAlarmSettings(settings: AlarmSettings, storage: StorageLike): Promise<AlarmSettings> {
  try {
    await storage.setItem(alarmStorageKey, JSON.stringify(settings));
    return settings;
  } catch (error) {
    throw new AppError('ALARM_PERSISTENCE_FAILED', 'No se pudo persistir la configuracion de alarma.', {
      cause: error,
      context: {
        settings,
      },
    });
  }
}

async function scheduleDailyWithRetry(
  scheduleDaily: (hour: number, minute: number) => Promise<string>,
  hour: number,
  minute: number
): Promise<string> {
  let lastError: unknown;

  for (let attempt = 1; attempt <= scheduleAttempts; attempt += 1) {
    try {
      if (attempt > 1) {
        logger.warn('alarm.schedule.retry', {
          attempt,
          hour,
          minute,
        });
      }

      return await scheduleDaily(hour, minute);
    } catch (error) {
      lastError = error;
    }
  }

  throw new AppError(
    'ALARM_SCHEDULING_FAILED',
    'No se pudo sincronizar la alarma diaria despues de varios intentos.',
    {
      cause: lastError,
      context: {
        hour,
        minute,
        attempts: scheduleAttempts,
      },
    }
  );
}

export async function loadAlarmSettings(deps?: AlarmServiceDeps): Promise<AlarmSettings> {
  const { storage } = getDeps(deps);
  let storedValue: string | null;

  try {
    storedValue = await storage.getItem(alarmStorageKey);
  } catch (error) {
    logger.error('alarm.load.failed', {
      error: normalizeUnknownError(error).message,
    });
    return createDefaultAlarmSettings();
  }

  if (!storedValue) {
    return createDefaultAlarmSettings();
  }

  try {
    const parsed = JSON.parse(storedValue) as Partial<AlarmSettings>;
    const validatedTime = validateAlarmTime({
      hour: parsed.hour ?? 7,
      minute: parsed.minute ?? 0,
    });

    return {
      hour: validatedTime.hour,
      minute: validatedTime.minute,
      enabled: Boolean(parsed.enabled),
      notificationId: typeof parsed.notificationId === 'string' ? parsed.notificationId : null,
    };
  } catch {
    logger.warn('alarm.load.invalidPayload');
    return createDefaultAlarmSettings();
  }
}

export function createAlarmDraft(settings: AlarmSettings): AlarmDraft {
  return {
    hour: settings.hour,
    minute: settings.minute,
  };
}

export function isAlarmTimedOut(startedAt: number | null, now: number = Date.now()): boolean {
  if (!startedAt) {
    return false;
  }

  return now - startedAt >= alarmDurationMs;
}

export async function saveAlarmTime(
  settings: AlarmSettings,
  nextTime: AlarmTimeInput,
  deps?: AlarmServiceDeps
): Promise<AlarmSettings> {
  const resolvedDeps = getDeps(deps);
  const validatedTime = validateAlarmTime(nextTime);
  const nextSettings: AlarmSettings = {
    ...settings,
    hour: validatedTime.hour,
    minute: validatedTime.minute,
  };

  await resolvedDeps.requestPermissionIfNeeded();

  if (!nextSettings.enabled) {
    return persistAlarmSettings(nextSettings, resolvedDeps.storage);
  }

  try {
    await resolvedDeps.cancelScheduled(nextSettings.notificationId);
  } catch (error) {
    throw new AppError('ALARM_SCHEDULING_FAILED', 'No se pudo cancelar la alarma anterior.', {
      cause: error,
      context: {
        notificationId: nextSettings.notificationId,
      },
    });
  }

  const notificationId = await scheduleDailyWithRetry(
    resolvedDeps.scheduleDaily,
    nextSettings.hour,
    nextSettings.minute
  );

  return persistAlarmSettings(
    {
      ...nextSettings,
      notificationId,
    },
    resolvedDeps.storage
  );
}

export async function toggleAlarmEnabled(
  settings: AlarmSettings,
  deps?: AlarmServiceDeps
): Promise<AlarmSettings> {
  const resolvedDeps = getDeps(deps);

  if (settings.enabled) {
    try {
      await resolvedDeps.cancelScheduled(settings.notificationId);
    } catch (error) {
      throw new AppError('ALARM_SCHEDULING_FAILED', 'No se pudo desprogramar la alarma activa.', {
        cause: error,
        context: {
          notificationId: settings.notificationId,
        },
      });
    }

    return persistAlarmSettings(
      {
        ...settings,
        enabled: false,
        notificationId: null,
      },
      resolvedDeps.storage
    );
  }

  const hasPermission = await resolvedDeps.ensurePermission();

  if (!hasPermission) {
    throw new Error('Permiso de notificaciones requerido para activar la alarma.');
  }

  const notificationId = await scheduleDailyWithRetry(resolvedDeps.scheduleDaily, settings.hour, settings.minute);

  return persistAlarmSettings(
    {
      ...settings,
      enabled: true,
      notificationId,
    },
    resolvedDeps.storage
  );
}