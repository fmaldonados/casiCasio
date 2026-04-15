export type ChronoDisplay = {
  mainText: string;
  helperText: string;
};

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

export function formatChronoDisplay(elapsedMs: number): ChronoDisplay {
  const safeElapsed = Math.max(0, elapsedMs);
  const totalSeconds = Math.floor(safeElapsed / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  // Visual fraction rounded to tenths for a Casio-like display feel.
  const fractionTenths = Math.round((safeElapsed % 1000) / 100);
  const carry = fractionTenths === 10 ? 1 : 0;

  const adjustedSeconds = seconds + carry;
  const adjustedMinutes = minutes + Math.floor(adjustedSeconds / 60);
  const normalizedSeconds = adjustedSeconds % 60;
  const normalizedTenths = carry === 1 ? 0 : fractionTenths;

  return {
    mainText: `${pad2(adjustedMinutes)}:${pad2(normalizedSeconds)}.${normalizedTenths}`,
    helperText: `${safeElapsed} ms`,
  };
}
