import { ReactNode } from 'react';

import { AppMode } from '../navigation/modeStateMachine';
import { CasioPalette } from '../theme/colors';
import { CasioShell } from './CasioShell';

type CasioFrameProps = {
  palette: CasioPalette;
  isLightOn: boolean;
  activeMode: AppMode;
  onLightPress: () => void;
  onModePress: () => void;
  onStartStopPress: () => void;
  onAdjustPress: () => void;
  screen: ReactNode;
};

export function CasioFrame({
  palette,
  isLightOn,
  activeMode,
  onLightPress,
  onModePress,
  onStartStopPress,
  onAdjustPress,
  screen,
}: CasioFrameProps) {
  return (
    <CasioShell
      palette={palette}
      isLightOn={isLightOn}
      activeMode={activeMode}
      onLightPress={onLightPress}
      onModePress={onModePress}
      onStartStopPress={onStartStopPress}
      onAdjustPress={onAdjustPress}
      screen={screen}
    />
  );
}
