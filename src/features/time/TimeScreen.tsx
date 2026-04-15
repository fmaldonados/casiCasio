import { CasioPalette } from '../../theme/colors';
import { useClockStore } from '../../store/useClockStore';
import { CasioDisplay } from '../../ui/CasioDisplay';

type TimeScreenProps = {
  palette: CasioPalette;
  isLightOn: boolean;
  alarmEnabled: boolean;
};

export function TimeScreen({ palette, isLightOn, alarmEnabled }: TimeScreenProps) {
  const timeText = useClockStore((clockState) => clockState.timeText);
  const weekdayText = useClockStore((clockState) => clockState.weekdayText);

  return (
    <CasioDisplay
      palette={palette}
      topLeftText="WR"
      topCenterText="TIME"
      topRightText={isLightOn ? 'LIGHT ON' : 'LIGHT OFF'}
      mainText={timeText}
      bottomLeftText={weekdayText}
      bottomCenterText="24H"
      bottomRightText={alarmEnabled ? 'ALM ON' : 'ALM OFF'}
    />
  );
}
