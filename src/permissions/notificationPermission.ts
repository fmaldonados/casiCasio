import * as Notifications from 'expo-notifications';

export type NotificationPermissionState = 'granted' | 'denied' | 'undetermined';

export async function getNotificationPermissionState(): Promise<NotificationPermissionState> {
  const settings = await Notifications.getPermissionsAsync();

  if (settings.granted || settings.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL) {
    return 'granted';
  }

  if (settings.canAskAgain) {
    return 'undetermined';
  }

  return 'denied';
}

export async function requestNotificationPermissionIfNeeded(): Promise<boolean> {
  const currentState = await getNotificationPermissionState();

  if (currentState === 'granted') {
    return true;
  }

  if (currentState === 'denied') {
    return false;
  }

  const response = await Notifications.requestPermissionsAsync({
    ios: {
      allowAlert: true,
      allowBadge: false,
      allowSound: true,
    },
  });

  return response.granted || response.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL;
}

export async function ensureNotificationPermission(): Promise<boolean> {
  return requestNotificationPermissionIfNeeded();
}