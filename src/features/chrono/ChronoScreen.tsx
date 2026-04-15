import { CasioPalette } from '../../theme/colors';
import { CasioDisplay } from '../../ui/CasioDisplay';
import { useChronoStore } from '../../store/useChronoStore';

type ChronoScreenProps = {
  palette: CasioPalette;
  isLightOn: boolean;
};

export function ChronoScreen({ palette, isLightOn }: ChronoScreenProps) {
  const phase = useChronoStore((chronoState) => chronoState.phase);
  const mainText = useChronoStore((chronoState) => chronoState.mainText);
  const helperText = useChronoStore((chronoState) => chronoState.helperText);

  const phaseLabel =
    phase === 'running' ? 'RUN' : phase === 'paused' ? 'PAUSE' : 'READY';

  return (
    <CasioDisplay
      palette={palette}
      topLeftText="WR"
      topCenterText="CHRONO"
      topRightText={isLightOn ? 'LIGHT ON' : 'LIGHT OFF'}
      mainText={mainText}
      helperText={helperText}
      bottomLeftText="MODE"
      bottomCenterText={phaseLabel}
      bottomRightText="1/10S"
      mainTextTestID="chrono-time"
      helperTextTestID="chrono-helper"
    />
  );
}
