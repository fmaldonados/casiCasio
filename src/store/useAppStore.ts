import { useSyncExternalStore } from 'react';

import { AppError, normalizeUnknownError } from '../core/error/AppError';
import { logger } from '../core/logging/logger';
import {
  dismissPresentedAlarmNotifications,
  ensureAlarmNotificationChannel,
} from '../features/alarm/alarmScheduler';
import {
  alarmDurationMs,
  createAlarmDraft,
  createDefaultAlarmSettings,
  isAlarmTimedOut,
  loadAlarmSettings,
  saveAlarmTime,
  toggleAlarmEnabled,
  type AlarmDraft,
  type AlarmSettings,
} from '../features/alarm/alarmService';
import { incrementAlarmValue } from '../features/alarm/alarmValidation';
import { getNextMode, type AppMode } from '../navigation/modeStateMachine';

type AlarmEditMode = 'view' | 'hour' | 'minute';

type AppState = {
  mode: AppMode;
  alarm: AlarmSettings;
  alarmDraft: AlarmDraft;
  alarmEditMode: AlarmEditMode;
  isAlarmRinging: boolean;
  alarmRingingStartedAt: number | null;
  alarmMessage: string | null;
  isHydrated: boolean;
};

const listeners = new Set<() => void>();

function createInitialState(): AppState {
  const defaultAlarm = createDefaultAlarmSettings();

  return {
    mode: 'TIME',
    alarm: defaultAlarm,
    alarmDraft: createAlarmDraft(defaultAlarm),
    alarmEditMode: 'view',
    isAlarmRinging: false,
    alarmRingingStartedAt: null,
    alarmMessage: null,
    isHydrated: false,
  };
}

let isInitializing = false;
let state: AppState = createInitialState();

function emit() {
  listeners.forEach((listener) => listener());
}

function setState(nextPartial: Partial<AppState>) {
  state = {
    ...state,
    ...nextPartial,
  };
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useAppStore<T>(selector: (appState: AppState) => T): T {
  return useSyncExternalStore(subscribe, () => selector(state), () => selector(state));
}

export async function initializeAppStore(): Promise<void> {
  if (state.isHydrated || isInitializing) {
    return;
  }

  isInitializing = true;

  try {
    await ensureAlarmNotificationChannel();
    const alarm = await loadAlarmSettings();

    setState({
      alarm,
      alarmDraft: createAlarmDraft(alarm),
      isHydrated: true,
      alarmMessage: null,
    });
    logger.info('app.store.initialized', {
      mode: state.mode,
      alarmEnabled: alarm.enabled,
    });
  } catch (error) {
    const normalized = normalizeUnknownError(error);
    logger.error('app.store.initializationFailed', {
      code: normalized.code,
      message: normalized.message,
    });
    setState({
      isHydrated: true,
      alarmMessage: normalized.message,
    });
    throw new AppError('APP_INITIALIZATION_FAILED', normalized.message, {
      cause: error,
    });
  } finally {
    isInitializing = false;
  }
}

export async function pressMode(): Promise<void> {
  if (state.isAlarmRinging) {
    await stopAlarmRinging();
    return;
  }

  setState({
    mode: getNextMode(state.mode),
    alarmEditMode: 'view',
    alarmDraft: createAlarmDraft(state.alarm),
    alarmMessage: null,
  });
  logger.info('app.mode.changed', {
    mode: state.mode,
  });
}

export async function pressAdjust(): Promise<void> {
  if (state.isAlarmRinging) {
    await stopAlarmRinging();
    return;
  }

  if (state.mode !== 'ALARM') {
    return;
  }

  if (state.alarmEditMode === 'view') {
    setState({
      alarmEditMode: 'hour',
      alarmDraft: createAlarmDraft(state.alarm),
      alarmMessage: 'EDIT HOUR',
    });
    logger.debug('alarm.edit.started');
    return;
  }

  if (state.alarmEditMode === 'hour') {
    setState({
      alarmEditMode: 'minute',
      alarmMessage: 'EDIT MINUTE',
    });
    logger.debug('alarm.edit.stepChanged', { step: 'minute' });
    return;
  }

  try {
    const alarm = await saveAlarmTime(state.alarm, state.alarmDraft);
    setState({
      alarm,
      alarmDraft: createAlarmDraft(alarm),
      alarmEditMode: 'view',
      alarmMessage: 'ALARM SAVED',
    });
  } catch (error) {
    const normalized = normalizeUnknownError(error);
    logger.error('alarm.edit.saveFailed', {
      code: normalized.code,
      message: normalized.message,
    });
    setState({
      alarmMessage: normalized.message,
    });
  }
}

export async function pressStartStop(): Promise<void> {
  if (state.isAlarmRinging) {
    await stopAlarmRinging();
    return;
  }

  if (state.mode !== 'ALARM') {
    return;
  }

  if (state.alarmEditMode === 'hour') {
    setState({
      alarmDraft: {
        ...state.alarmDraft,
        hour: incrementAlarmValue(state.alarmDraft.hour, 23),
      },
      alarmMessage: 'EDIT HOUR',
    });
    return;
  }

  if (state.alarmEditMode === 'minute') {
    setState({
      alarmDraft: {
        ...state.alarmDraft,
        minute: incrementAlarmValue(state.alarmDraft.minute, 59),
      },
      alarmMessage: 'EDIT MINUTE',
    });
    return;
  }

  try {
    const alarm = await toggleAlarmEnabled(state.alarm);
    setState({
      alarm,
      alarmDraft: createAlarmDraft(alarm),
      alarmMessage: alarm.enabled ? 'ALARM ON' : 'ALARM OFF',
    });
    logger.info('alarm.toggle', {
      enabled: alarm.enabled,
    });
  } catch (error) {
    const normalized = normalizeUnknownError(error);
    logger.error('alarm.toggle.failed', {
      code: normalized.code,
      message: normalized.message,
    });
    setState({
      alarmMessage: normalized.message,
    });
  }
}

export function handleAlarmNotificationEvent(): void {
  setState({
    mode: 'ALARM',
    isAlarmRinging: true,
    alarmRingingStartedAt: Date.now(),
    alarmEditMode: 'view',
    alarmDraft: createAlarmDraft(state.alarm),
    alarmMessage: 'PRESS ANY BUTTON',
  });
  logger.warn('alarm.ringing.started');
}

export async function stopAlarmRinging(): Promise<void> {
  if (!state.isAlarmRinging) {
    return;
  }

  await dismissPresentedAlarmNotifications();

  setState({
    isAlarmRinging: false,
    alarmRingingStartedAt: null,
    alarmMessage: 'ALARM STOPPED',
  });
  logger.info('alarm.ringing.stopped');
}

export function shouldAutoStopAlarm(now: number = Date.now()): boolean {
  return isAlarmTimedOut(state.alarmRingingStartedAt, now);
}

export function resetAppStoreForTests(): void {
  isInitializing = false;
  state = createInitialState();
  emit();
}

export { alarmDurationMs };