import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import * as Speech from 'expo-speech';
import { useCallback, useEffect, useRef, useState } from 'react';
import * as Notifications from 'expo-notifications';
import { Platform, Vibration } from 'react-native';

import { normalizeUnknownError } from './src/core/error/AppError';
import { logger } from './src/core/logging/logger';
import { AlarmScreen } from './src/features/alarm/AlarmScreen';
import { ChronoScreen } from './src/features/chrono/ChronoScreen';
import { TimeScreen } from './src/features/time/TimeScreen';
import {
  alarmDurationMs,
  handleAlarmNotificationEvent,
  initializeAppStore,
  pressAdjust,
  pressMode,
  pressStartStop,
  stopAlarmRinging,
  useAppStore,
} from './src/store/useAppStore';
import { startClock, stopClock } from './src/store/useClockStore';
import {
  cleanupChronoStore,
  resetChronoRun,
  startChronoRun,
  stopChronoRun,
  useChronoStore,
} from './src/store/useChronoStore';
import { useClockStore } from './src/store/useClockStore';
import { lightDurationMs, lightPalette, normalPalette } from './src/theme/colors';
import { CasioFrame } from './src/ui/CasioFrame';

export default function App() {
  const [digitalFontLoaded] = useFonts({
    Digital7: require('./assets/fonts/digital-7-mono.ttf'),
  });
  const [isLightOn, setIsLightOn] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mode = useAppStore((appState) => appState.mode);
  const alarm = useAppStore((appState) => appState.alarm);
  const alarmDraft = useAppStore((appState) => appState.alarmDraft);
  const alarmEditMode = useAppStore((appState) => appState.alarmEditMode);
  const isAlarmRinging = useAppStore((appState) => appState.isAlarmRinging);
  const alarmMessage = useAppStore((appState) => appState.alarmMessage);
  const now = useClockStore((clockState) => clockState.now);
  const chronoPhase = useChronoStore((chronoState) => chronoState.phase);
  const lastTriggeredMinuteRef = useRef<string | null>(null);

  const handleLightPress = useCallback(() => {
    if (isAlarmRinging) {
      void stopAlarmRinging().catch((error) => {
        const normalized = normalizeUnknownError(error);
        logger.error('alarm.ringing.stopFailed', {
          message: normalized.message,
        });
      });
      return;
    }

    setIsLightOn(true);

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      setIsLightOn(false);
      timeoutRef.current = null;
    }, lightDurationMs);

    logger.debug('ui.light.activated', { durationMs: lightDurationMs });
  }, [isAlarmRinging]);

  useEffect(() => {
    startClock();
    void initializeAppStore().catch((error) => {
      const normalized = normalizeUnknownError(error);
      logger.error('app.initializationFailed', {
        message: normalized.message,
      });
    });

    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });

    const receivedSubscription = Notifications.addNotificationReceivedListener((notification) => {
      if (notification.request.content.data?.kind === 'daily-alarm') {
        handleAlarmNotificationEvent();
      }
    });

    const responseSubscription = Notifications.addNotificationResponseReceivedListener((response) => {
      if (response.notification.request.content.data?.kind === 'daily-alarm') {
        handleAlarmNotificationEvent();
      }
    });

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      receivedSubscription.remove();
      responseSubscription.remove();
      cleanupChronoStore();
      stopClock();
    };
  }, []);

  const handleStartStopPress = useCallback(() => {
    if (mode === 'CHRONO') {
      if (chronoPhase === 'running') {
        stopChronoRun();
      } else {
        startChronoRun();
      }
      return;
    }

    void pressStartStop().catch((error) => {
      const normalized = normalizeUnknownError(error);
      logger.error('ui.startStop.failed', {
        message: normalized.message,
      });
    });
  }, [chronoPhase, mode]);

  const handleAdjustPress = useCallback(() => {
    if (mode === 'CHRONO') {
      if (chronoPhase !== 'running') {
        resetChronoRun();
      }
      return;
    }

    void pressAdjust().catch((error) => {
      const normalized = normalizeUnknownError(error);
      logger.error('ui.adjust.failed', {
        message: normalized.message,
      });
    });
  }, [chronoPhase, mode]);

  useEffect(() => {
    if (!alarm.enabled || isAlarmRinging) {
      return;
    }

    if (now.getHours() !== alarm.hour || now.getMinutes() !== alarm.minute) {
      return;
    }

    // Trigger once per minute to avoid duplicate rings on the same minute tick.
    const triggerMinuteKey = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}-${now.getHours()}-${now.getMinutes()}`;

    if (lastTriggeredMinuteRef.current === triggerMinuteKey) {
      return;
    }

    lastTriggeredMinuteRef.current = triggerMinuteKey;
    handleAlarmNotificationEvent();
  }, [alarm.enabled, alarm.hour, alarm.minute, isAlarmRinging, now]);

  useEffect(() => {
    if (!isAlarmRinging) {
      return;
    }

    let iosIntervalId: ReturnType<typeof setInterval> | null = null;
    let soundIntervalId: ReturnType<typeof setInterval> | null = null;

    const speakAlarm = () => {
      Speech.stop();
      Speech.speak('Buenos dias licenciado', {
        language: 'es-ES',
        pitch: 1,
        rate: 1,
      });
    };

    speakAlarm();
    soundIntervalId = setInterval(speakAlarm, 2500);

    if (Platform.OS === 'ios') {
      Vibration.vibrate();
      iosIntervalId = setInterval(() => {
        Vibration.vibrate();
      }, 1200);
    } else {
      Vibration.vibrate([0, 220, 120, 220], true);
    }

    const timerId = setTimeout(() => {
      void stopAlarmRinging().catch((error) => {
        const normalized = normalizeUnknownError(error);
        logger.error('alarm.autoStop.failed', {
          message: normalized.message,
        });
      });
    }, alarmDurationMs);

    return () => {
      clearTimeout(timerId);
      if (iosIntervalId) {
        clearInterval(iosIntervalId);
      }
      if (soundIntervalId) {
        clearInterval(soundIntervalId);
      }
      Speech.stop();
      Vibration.cancel();
    };
  }, [isAlarmRinging]);

  const palette = isLightOn ? lightPalette : normalPalette;

  useEffect(() => {
    if (digitalFontLoaded) {
      logger.info('ui.font.digital7.loaded');
    }
  }, [digitalFontLoaded]);

  const screen = (() => {
    if (mode === 'ALARM') {
      return (
        <AlarmScreen
          palette={palette}
          isLightOn={isLightOn}
          alarm={alarm}
          alarmDraft={alarmDraft}
          editMode={alarmEditMode}
          isRinging={isAlarmRinging}
          message={alarmMessage}
        />
      );
    }

    if (mode === 'CHRONO') {
      return <ChronoScreen palette={palette} isLightOn={isLightOn} />;
    }

    return <TimeScreen palette={palette} isLightOn={isLightOn} alarmEnabled={alarm.enabled} />;
  })();

  return (
    <>
      <CasioFrame
        palette={palette}
        isLightOn={isLightOn}
        activeMode={mode}
        onLightPress={handleLightPress}
        onModePress={() => {
          void pressMode().catch((error) => {
            const normalized = normalizeUnknownError(error);
            logger.error('ui.mode.failed', {
              message: normalized.message,
            });
          });
        }}
        onStartStopPress={handleStartStopPress}
        onAdjustPress={handleAdjustPress}
        screen={screen}
      />
      <StatusBar style="light" />
    </>
  );
}
