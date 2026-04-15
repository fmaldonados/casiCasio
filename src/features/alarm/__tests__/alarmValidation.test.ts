import { formatAlarmValue, incrementAlarmValue, validateAlarmTime } from '../alarmValidation';

describe('alarmValidation', () => {
  it('validates alarm hour and minute ranges', () => {
    expect(validateAlarmTime({ hour: 6, minute: 30 })).toEqual({ hour: 6, minute: 30 });
    expect(() => validateAlarmTime({ hour: 24, minute: 0 })).toThrow();
    expect(() => validateAlarmTime({ hour: 10, minute: 60 })).toThrow();
  });

  it('increments values with cyclic wrap', () => {
    expect(incrementAlarmValue(23, 23)).toBe(0);
    expect(incrementAlarmValue(59, 59)).toBe(0);
    expect(incrementAlarmValue(8, 23)).toBe(9);
  });

  it('formats values with two digits', () => {
    expect(formatAlarmValue(0)).toBe('00');
    expect(formatAlarmValue(9)).toBe('09');
    expect(formatAlarmValue(23)).toBe('23');
  });
});