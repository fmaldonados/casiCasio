export type AlarmTimeInput = {
  hour: number;
  minute: number;
};

export function validateAlarmTime(input: AlarmTimeInput): AlarmTimeInput {
  if (!Number.isInteger(input.hour) || input.hour < 0 || input.hour > 23) {
    throw new Error('La hora de la alarma debe estar entre 0 y 23.');
  }

  if (!Number.isInteger(input.minute) || input.minute < 0 || input.minute > 59) {
    throw new Error('El minuto de la alarma debe estar entre 0 y 59.');
  }

  return input;
}

export function incrementAlarmValue(value: number, maxValue: number): number {
  return value >= maxValue ? 0 : value + 1;
}

export function formatAlarmValue(value: number): string {
  return String(value).padStart(2, '0');
}