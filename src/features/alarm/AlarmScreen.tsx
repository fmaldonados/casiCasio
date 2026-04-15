import { CasioPalette } from '../../theme/colors';
import { CasioDisplay } from '../../ui/CasioDisplay';
import { AlarmDraft, AlarmSettings } from './alarmService';
import { formatAlarmValue } from './alarmValidation';

type AlarmScreenProps = {
  palette: CasioPalette;
  isLightOn: boolean;
  alarm: AlarmSettings;
  alarmDraft: AlarmDraft;
  editMode: 'view' | 'hour' | 'minute';
  isRinging: boolean;
  message: string | null;
};

function formatAlarmDisplay(hour: number, minute: number, editMode: 'view' | 'hour' | 'minute'): string {
  const hourText = formatAlarmValue(hour);
  const minuteText = formatAlarmValue(minute);

  if (editMode === 'hour') {
    return `[${hourText}]:${minuteText}`;
  }

  if (editMode === 'minute') {
    return `${hourText}:[${minuteText}]`;
  }

  return `${hourText}:${minuteText}`;
}

function getHelperText(editMode: 'view' | 'hour' | 'minute', isRinging: boolean, message: string | null) {
  if (isRinging) {
    return 'PRESS ANY BUTTON';
  }

  if (editMode === 'hour') {
    return 'SET HOUR';
  }

  if (editMode === 'minute') {
    return 'SET MIN';
  }

  return message ?? 'START/STOP = ON/OFF';
}

export function AlarmScreen({
  palette,
  isLightOn,
  alarm,
  alarmDraft,
  editMode,
  isRinging,
  message,
}: AlarmScreenProps) {
  const displayHour = editMode === 'view' ? alarm.hour : alarmDraft.hour;
  const displayMinute = editMode === 'view' ? alarm.minute : alarmDraft.minute;

  return (
    <CasioDisplay
      palette={palette}
      topLeftText="WR"
      topCenterText="ALARM"
      topRightText={isLightOn ? 'LIGHT ON' : isRinging ? 'RINGING' : 'LIGHT OFF'}
      mainText={formatAlarmDisplay(displayHour, displayMinute, editMode)}
      helperText={getHelperText(editMode, isRinging, message)}
      bottomLeftText="DAILY"
      bottomCenterText={editMode === 'view' ? 'ADJUST' : 'EDIT'}
      bottomRightText={alarm.enabled ? 'ON' : 'OFF'}
      mainTextTestID="alarm-time"
      helperTextTestID="alarm-message"
    />
  );
}