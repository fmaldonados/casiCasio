import { useSyncExternalStore } from 'react';

import {
  createChronoState,
  getElapsedMs,
  resetChrono,
  startChrono,
  stopChrono,
  type ChronoPhase,
  type ChronoState,
} from '../features/chrono/chronoEngine';
import { formatChronoDisplay } from '../features/chrono/chronoFormatter';

type ChronoStoreState = {
  chrono: ChronoState;
  elapsedMs: number;
  phase: ChronoPhase;
  mainText: string;
  helperText: string;
};

const defaultRefreshMs = Number(process.env.EXPO_PUBLIC_CHRONO_REFRESH_MS ?? '100');
const refreshMs = Number.isFinite(defaultRefreshMs) && defaultRefreshMs > 0 ? defaultRefreshMs : 100;

const listeners = new Set<() => void>();

let state: ChronoStoreState = makeStoreState(createChronoState(), Date.now());
let timerId: ReturnType<typeof setInterval> | null = null;

function makeStoreState(chrono: ChronoState, nowMs: number): ChronoStoreState {
  const elapsedMs = getElapsedMs(chrono, nowMs);
  const display = formatChronoDisplay(elapsedMs);

  return {
    chrono,
    elapsedMs,
    phase: chrono.phase,
    mainText: display.mainText,
    helperText: display.helperText,
  };
}

function emit(nextChrono: ChronoState, nowMs: number) {
  state = makeStoreState(nextChrono, nowMs);
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function startTicker() {
  if (timerId) {
    return;
  }

  timerId = setInterval(() => {
    if (state.phase !== 'running') {
      return;
    }

    emit(state.chrono, Date.now());
  }, refreshMs);
}

function stopTicker() {
  if (!timerId) {
    return;
  }

  clearInterval(timerId);
  timerId = null;
}

export function startChronoRun() {
  const now = Date.now();
  const next = startChrono(state.chrono, now);

  emit(next, now);
  if (next.phase === 'running') {
    startTicker();
  }
}

export function stopChronoRun() {
  const now = Date.now();
  const next = stopChrono(state.chrono, now);

  emit(next, now);
  stopTicker();
}

export function resetChronoRun() {
  const now = Date.now();
  const next = resetChrono();

  emit(next, now);
  stopTicker();
}

export function cleanupChronoStore() {
  stopTicker();
}

export function resetChronoStoreForTests() {
  stopTicker();
  state = makeStoreState(createChronoState(), Date.now());
  listeners.forEach((listener) => listener());
}

export function useChronoStore<T>(selector: (chronoState: ChronoStoreState) => T): T {
  return useSyncExternalStore(subscribe, () => selector(state), () => selector(state));
}
