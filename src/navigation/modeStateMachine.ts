export type AppMode = 'TIME' | 'ALARM' | 'CHRONO';
export type ModeEvent = 'MODE';

const modeOrder: AppMode[] = ['TIME', 'ALARM', 'CHRONO'];

export function isAppMode(value: string): value is AppMode {
  return modeOrder.includes(value as AppMode);
}

export function transitionMode(currentMode: AppMode, event: ModeEvent): AppMode {
  if (event !== 'MODE') {
    return currentMode;
  }

  const currentIndex = modeOrder.indexOf(currentMode);

  if (currentIndex === -1) {
    return 'TIME';
  }

  return modeOrder[(currentIndex + 1) % modeOrder.length];
}

export function getNextMode(currentMode: AppMode): AppMode {
  return transitionMode(currentMode, 'MODE');
}

export function getModeOrder(): readonly AppMode[] {
  return modeOrder;
}