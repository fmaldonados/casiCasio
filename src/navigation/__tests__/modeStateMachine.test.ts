import { getModeOrder, getNextMode, isAppMode, transitionMode } from '../modeStateMachine';

describe('modeStateMachine', () => {
  it('cycles TIME -> ALARM -> CHRONO -> TIME', () => {
    expect(getNextMode('TIME')).toBe('ALARM');
    expect(getNextMode('ALARM')).toBe('CHRONO');
    expect(getNextMode('CHRONO')).toBe('TIME');
  });

  it('transitions explicitly with MODE event', () => {
    expect(transitionMode('TIME', 'MODE')).toBe('ALARM');
    expect(transitionMode('CHRONO', 'MODE')).toBe('TIME');
  });

  it('validates supported modes and order for UI indicators', () => {
    expect(isAppMode('TIME')).toBe(true);
    expect(isAppMode('INVALID')).toBe(false);
    expect(getModeOrder()).toEqual(['TIME', 'ALARM', 'CHRONO']);
  });

  it('remains stable after rapid mode button sequences', () => {
    let mode = 'TIME' as const;

    for (let index = 0; index < 200; index += 1) {
      mode = getNextMode(mode);
      expect(isAppMode(mode)).toBe(true);
    }

    expect(mode).toBe('CHRONO');
  });
});
