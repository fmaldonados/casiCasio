import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { validateAlarmTime } from './alarmValidation';

export const alarmNotificationChannelId = 'daily-alarm';

export function getNextAlarmTriggerDate(hour: number, minute: number, now: Date = new Date()): Date {
  validateAlarmTime({ hour, minute });

  const nextTrigger = new Date(now);
  nextTrigger.setHours(hour, minute, 0, 0);

  if (nextTrigger.getTime() <= now.getTime()) {
    nextTrigger.setDate(nextTrigger.getDate() + 1);
  }

  return nextTrigger;
}

export async function ensureAlarmNotificationChannel(): Promise<void> {
  if (Platform.OS !== 'android') {
    return;
  }

  await Notifications.setNotificationChannelAsync(alarmNotificationChannelId, {
    name: 'Alarmas Casio',
    importance: Notifications.AndroidImportance.MAX,
    sound: 'default',
    enableVibrate: true,
    vibrationPattern: [0, 200, 120, 200],
    lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
  });
}

export async function scheduleDailyAlarm(hour: number, minute: number): Promise<string> {
  validateAlarmTime({ hour, minute });

  await ensureAlarmNotificationChannel();

  return Notifications.scheduleNotificationAsync({
    content: {
      title: 'CASIO ALARM',
      body: `Alarma ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
      sound: 'default',
      data: { kind: 'daily-alarm' },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
      channelId: Platform.OS === 'android' ? alarmNotificationChannelId : undefined,
    },
  });
}

export async function cancelScheduledAlarm(notificationId: string | null): Promise<void> {
  if (!notificationId) {
    return;
  }

  await Notifications.cancelScheduledNotificationAsync(notificationId);
}

export async function dismissPresentedAlarmNotifications(): Promise<void> {
  await Notifications.dismissAllNotificationsAsync();
}