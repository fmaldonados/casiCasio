export type ChronoPhase = 'idle' | 'running' | 'paused';

export type ChronoState = {
  phase: ChronoPhase;
  accumulatedMs: number;
  startedAtMs: number | null;
};

export function createChronoState(): ChronoState {
  return {
    phase: 'idle',
    accumulatedMs: 0,
    startedAtMs: null,
  };
}

export function getElapsedMs(state: ChronoState, nowMs: number): number {
  if (state.phase !== 'running' || state.startedAtMs === null) {
    return state.accumulatedMs;
  }

  return state.accumulatedMs + Math.max(0, nowMs - state.startedAtMs);
}

export function startChrono(state: ChronoState, nowMs: number): ChronoState {
  if (state.phase === 'running') {
    return state;
  }

  return {
    phase: 'running',
    accumulatedMs: state.accumulatedMs,
    startedAtMs: nowMs,
  };
}

export function stopChrono(state: ChronoState, nowMs: number): ChronoState {
  if (state.phase !== 'running') {
    return state;
  }

  return {
    phase: 'paused',
    accumulatedMs: getElapsedMs(state, nowMs),
    startedAtMs: null,
  };
}

export function resetChrono(): ChronoState {
  return createChronoState();
}
