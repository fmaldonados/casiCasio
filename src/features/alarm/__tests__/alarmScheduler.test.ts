import { getNextAlarmTriggerDate } from '../alarmScheduler';

describe('alarmScheduler', () => {
  it('returns today when alarm is still ahead', () => {
    const now = new Date(2026, 3, 8, 8, 0, 0, 0);
    const next = getNextAlarmTriggerDate(8, 30, now);

    expect(next.getFullYear()).toBe(2026);
    expect(next.getMonth()).toBe(3);
    expect(next.getDate()).toBe(8);
    expect(next.getHours()).toBe(8);
    expect(next.getMinutes()).toBe(30);
  });

  it('returns tomorrow when alarm time already passed', () => {
    const now = new Date(2026, 3, 8, 8, 30, 0, 0);
    const next = getNextAlarmTriggerDate(8, 0, now);

    expect(next.getDate()).toBe(9);
    expect(next.getHours()).toBe(8);
    expect(next.getMinutes()).toBe(0);
  });
});