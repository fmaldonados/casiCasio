import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CasioPalette } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { typography } from '../theme/typography';

type CasioButtonsProps = {
  palette: CasioPalette;
  onLightPress: () => void;
  onModePress: () => void;
  onStartStopPress: () => void;
  onAdjustPress: () => void;
};

type ButtonConfig = {
  label: string;
  testID: string;
  onPress: () => void;
};

export function CasioButtons({
  palette,
  onLightPress,
  onModePress,
  onStartStopPress,
  onAdjustPress,
}: CasioButtonsProps) {
  const buttons: ButtonConfig[] = [
    { label: 'LIGHT', testID: 'btn-light', onPress: onLightPress },
    { label: 'MODE', testID: 'btn-mode', onPress: onModePress },
    { label: 'START/STOP', testID: 'btn-start-stop', onPress: onStartStopPress },
    { label: 'ADJUST', testID: 'btn-adjust', onPress: onAdjustPress },
  ];

  return (
    <View style={styles.wrap}>
      {buttons.map((button) => (
        <Pressable
          key={button.testID}
          testID={button.testID}
          onPress={button.onPress}
          style={({ pressed }) => [
            styles.button,
            { backgroundColor: palette.buttonBody, borderColor: palette.shellBorder },
            pressed && styles.buttonPressed,
          ]}
        >
          <Text style={[styles.buttonLabel, { color: palette.buttonText }]}>{button.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: spacing.sm,
  },
  button: {
    minWidth: '48%',
    borderWidth: 2,
    borderRadius: 8,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    alignItems: 'center',
  },
  buttonPressed: {
    opacity: 0.75,
    transform: [{ scale: 0.98 }],
  },
  buttonLabel: {
    ...typography.microLabel,
    fontSize: 10,
    letterSpacing: 1,
  },
});
