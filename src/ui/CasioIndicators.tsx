import { StyleSheet, Text, View } from 'react-native';

import { AppMode } from '../navigation/modeStateMachine';
import { CasioPalette } from '../theme/colors';
import { typography } from '../theme/typography';

type CasioIndicatorsProps = {
  palette: CasioPalette;
  activeMode: AppMode;
};

export function CasioIndicators({ palette, activeMode }: CasioIndicatorsProps) {
  const labels: AppMode[] = ['TIME', 'ALARM', 'CHRONO'];

  return (
    <View style={styles.wrap}>
      <Text style={[styles.microText, { color: palette.buttonText }]}>WATER RESIST</Text>
      <View style={styles.modes}>
        {labels.map((label) => (
          <Text
            key={label}
            style={[
              styles.modeText,
              { color: label === activeMode ? palette.displayBackground : palette.buttonText },
            ]}
          >
            {label}
          </Text>
        ))}
      </View>
      <Text style={[styles.microText, { color: palette.buttonText }]}>ILLUMINATOR</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    gap: 4,
  },
  modes: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  microText: {
    ...typography.microLabel,
    letterSpacing: 1.2,
    fontSize: 9,
  },
  modeText: {
    ...typography.microLabel,
    letterSpacing: 1,
    fontSize: 9,
  },
});
