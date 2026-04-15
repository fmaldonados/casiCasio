import {
  alarmDurationMs,
  createDefaultAlarmSettings,
  isAlarmTimedOut,
  saveAlarmTime,
  toggleAlarmEnabled,
} from '../alarmService';

describe('alarmService', () => {
  it('reschedules daily alarm when enabled alarm time changes', async () => {
    const cancelScheduled = jest.fn(async () => undefined);
    const scheduleDaily = jest.fn(async () => 'next-id');
    const storage = {
      getItem: jest.fn(async () => null),
      setItem: jest.fn(async () => undefined),
    };

    const result = await saveAlarmTime(
      {
        hour: 6,
        minute: 15,
        enabled: true,
        notificationId: 'previous-id',
      },
      { hour: 7, minute: 5 },
      {
        storage,
        requestPermissionIfNeeded: async () => true,
        scheduleDaily,
        cancelScheduled,
      }
    );

    expect(cancelScheduled).toHaveBeenCalledWith('previous-id');
    expect(scheduleDaily).toHaveBeenCalledWith(7, 5);
    expect(result).toMatchObject({ hour: 7, minute: 5, enabled: true, notificationId: 'next-id' });
  });

  it('toggles alarm on and off with scheduling side effects', async () => {
    const cancelScheduled = jest.fn(async () => undefined);
    const scheduleDaily = jest.fn(async () => 'alarm-id');
    const storage = {
      getItem: jest.fn(async () => null),
      setItem: jest.fn(async () => undefined),
    };

    const enabled = await toggleAlarmEnabled(createDefaultAlarmSettings(), {
      storage,
      ensurePermission: async () => true,
      scheduleDaily,
      cancelScheduled,
    });

    expect(enabled.enabled).toBe(true);
    expect(enabled.notificationId).toBe('alarm-id');

    const disabled = await toggleAlarmEnabled(enabled, {
      storage,
      ensurePermission: async () => true,
      scheduleDaily,
      cancelScheduled,
    });

    expect(cancelScheduled).toHaveBeenCalledWith('alarm-id');
    expect(disabled.enabled).toBe(false);
    expect(disabled.notificationId).toBeNull();
  });

  it('stops alarm after timeout threshold', () => {
    const startedAt = 1000;

    expect(isAlarmTimedOut(startedAt, startedAt + alarmDurationMs - 1)).toBe(false);
    expect(isAlarmTimedOut(startedAt, startedAt + alarmDurationMs)).toBe(true);
  });

  it('retries daily schedule sync when first attempt fails', async () => {
    const scheduleDaily = jest
      .fn<Promise<string>, [number, number]>()
      .mockRejectedValueOnce(new Error('temporary'))
      .mockResolvedValueOnce('alarm-id');
    const storage = {
      getItem: jest.fn(async () => null),
      setItem: jest.fn(async () => undefined),
    };

    const enabled = await toggleAlarmEnabled(createDefaultAlarmSettings(), {
      storage,
      ensurePermission: async () => true,
      scheduleDaily,
      cancelScheduled: async () => undefined,
    });

    expect(scheduleDaily).toHaveBeenCalledTimes(2);
    expect(enabled.enabled).toBe(true);
    expect(enabled.notificationId).toBe('alarm-id');
  });
});