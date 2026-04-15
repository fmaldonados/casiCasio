import { useSyncExternalStore } from 'react';

import { formatTimeDisplay } from '../features/time/timeFormatter';
import { createTimeService } from '../features/time/timeService';

type ClockState = {
  now: Date;
  timeText: string;
  weekdayText: string;
};

const timeService = createTimeService({ tickMs: 1000 });
const listeners = new Set<() => void>();

function makeClockState(date: Date): ClockState {
  const display = formatTimeDisplay(date);

  return {
    now: date,
    timeText: display.timeText,
    weekdayText: display.weekdayText,
  };
}

let state: ClockState = makeClockState(new Date());
let stopTicker: (() => void) | null = null;

function emit(date: Date) {
  state = makeClockState(date);
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function startClock() {
  if (stopTicker) {
    return;
  }

  stopTicker = timeService.start(emit);
}

export function stopClock() {
  if (!stopTicker) {
    return;
  }

  stopTicker();
  stopTicker = null;
}

export function useClockStore<T>(selector: (clockState: ClockState) => T): T {
  return useSyncExternalStore(subscribe, () => selector(state), () => selector(state));
}
