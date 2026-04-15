import {
  createChronoState,
  getElapsedMs,
  resetChrono,
  startChrono,
  stopChrono,
} from '../chronoEngine';

describe('chronoEngine', () => {
  it('computes elapsed milliseconds while running and paused', () => {
    const idle = createChronoState();
    const running = startChrono(idle, 1000);

    expect(getElapsedMs(running, 1600)).toBe(600);

    const paused = stopChrono(running, 2000);
    expect(getElapsedMs(paused, 3200)).toBe(1000);
  });

  it('resumes from paused state preserving accumulated time', () => {
    const firstRun = startChrono(createChronoState(), 1000);
    const paused = stopChrono(firstRun, 2500);
    const resumed = startChrono(paused, 5000);

    expect(getElapsedMs(resumed, 5600)).toBe(2100);
  });

  it('resets to idle state with zero elapsed', () => {
    const running = startChrono(createChronoState(), 1000);
    const paused = stopChrono(running, 2000);
    const reset = resetChrono();

    expect(paused.accumulatedMs).toBe(1000);
    expect(reset.phase).toBe('idle');
    expect(reset.accumulatedMs).toBe(0);
    expect(reset.startedAtMs).toBeNull();
  });
});
