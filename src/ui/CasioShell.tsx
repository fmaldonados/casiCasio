import { ReactNode } from 'react';

import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { AppMode } from '../navigation/modeStateMachine';
import { getCasioLayout } from '../styles/casioLayout';
import { CasioPalette } from '../theme/colors';
import { typography } from '../theme/typography';
import { CasioButtons } from './CasioButtons';
import { CasioIndicators } from './CasioIndicators';

type CasioShellProps = {
  palette: CasioPalette;
  isLightOn: boolean;
  activeMode: AppMode;
  onLightPress: () => void;
  onModePress: () => void;
  onStartStopPress: () => void;
  onAdjustPress: () => void;
  screen: ReactNode;
};

export function CasioShell({
  palette,
  isLightOn,
  activeMode,
  onLightPress,
  onModePress,
  onStartStopPress,
  onAdjustPress,
  screen,
}: CasioShellProps) {
  const { width, height } = useWindowDimensions();
  const layout = getCasioLayout(width, height);

  return (
    <LinearGradient colors={[palette.appBackground, '#121b1b']} style={[styles.background, { padding: layout.backgroundPadding }]}> 
      <View
        style={[
          styles.shell,
          {
            backgroundColor: palette.shellOuter,
            borderColor: palette.shellBorder,
            borderRadius: layout.shellRadius,
            maxWidth: layout.shellMaxWidth,
            padding: layout.shellPadding,
          },
        ]}
      >
        <View style={[styles.innerShell, { backgroundColor: palette.shellInner, padding: layout.innerPadding }]}> 
          <View style={styles.brandRow}>
            <Text style={[styles.brandLabel, { color: palette.buttonText }]}>CASIO</Text>
            <Text style={[styles.modelLabel, { color: palette.buttonText }]}>CHRONO ALARM</Text>
          </View>

          <CasioIndicators palette={palette} activeMode={activeMode} />

          <View
            style={[
              styles.displayGlow,
              {
                shadowColor: palette.glow,
                borderColor: palette.shellBorder,
                minHeight: layout.displayMinHeight,
              },
              isLightOn && styles.displayGlowOn,
            ]}
          >
            {screen}
          </View>

          <CasioButtons
            palette={palette}
            onLightPress={onLightPress}
            onModePress={onModePress}
            onStartStopPress={onStartStopPress}
            onAdjustPress={onAdjustPress}
          />

          <Text style={[styles.footerText, { color: palette.buttonText }]}>ALARM CHRONO SIGNAL</Text>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    justifyContent: 'center',
  },
  shell: {
    borderWidth: 3,
    width: '100%',
    alignSelf: 'center',
  },
  innerShell: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(20, 20, 20, 0.35)',
    gap: 10,
  },
  brandRow: {
    alignItems: 'center',
    gap: 2,
  },
  brandLabel: {
    ...typography.displaySmall,
    textAlign: 'center',
    letterSpacing: 3,
  },
  modelLabel: {
    ...typography.microLabel,
    textAlign: 'center',
    letterSpacing: 1.5,
    fontSize: 10,
  },
  displayGlow: {
    borderRadius: 14,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    justifyContent: 'center',
  },
  displayGlowOn: {
    shadowOpacity: 0.85,
    shadowRadius: 14,
  },
  footerText: {
    ...typography.microLabel,
    textAlign: 'center',
    letterSpacing: 1,
    fontSize: 9,
  },
});
