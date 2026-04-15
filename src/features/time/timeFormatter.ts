const WEEKDAY_LABELS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'] as const;

function pad2(value: number): string {
  return value.toString().padStart(2, '0');
}

export function formatTime24h(date: Date): string {
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}:${pad2(date.getSeconds())}`;
}

export function getWeekdayLabel(date: Date): string {
  return WEEKDAY_LABELS[date.getDay()];
}

export function formatTimeDisplay(date: Date): { timeText: string; weekdayText: string } {
  return {
    timeText: formatTime24h(date),
    weekdayText: getWeekdayLabel(date),
  };
}
