import { formatTime24h, getWeekdayLabel } from '../timeFormatter';

describe('timeFormatter', () => {
  it('formats time in fixed 24h format', () => {
    const date = new Date(2026, 3, 8, 17, 6, 9);

    expect(formatTime24h(date)).toBe('17:06:09');
  });

  it('returns correct weekday label', () => {
    const date = new Date(2026, 3, 9, 10, 0, 0);

    expect(getWeekdayLabel(date)).toBe('THU');
  });

  it('keeps formatter consistency on edge values', () => {
    const midnight = new Date(2026, 0, 1, 0, 0, 0);
    const endOfDay = new Date(2026, 0, 1, 23, 59, 59);

    expect(formatTime24h(midnight)).toBe('00:00:00');
    expect(formatTime24h(endOfDay)).toBe('23:59:59');
  });
});
