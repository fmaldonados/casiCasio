import { useState, useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { CasioPalette } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { typography } from '../theme/typography';

type CasioDisplayProps = {
  palette: CasioPalette;
  topLeftText: string;
  topCenterText: string;
  topRightText: string;
  mainText: string;
  helperText?: string;
  bottomLeftText: string;
  bottomCenterText: string;
  bottomRightText: string;
  mainTextTestID?: string;
  helperTextTestID?: string;
};

export function CasioDisplay({
  palette,
  topLeftText,
  topCenterText,
  topRightText,
  mainText,
  helperText,
  bottomLeftText,
  bottomCenterText,
  bottomRightText,
  mainTextTestID,
  helperTextTestID,
}: CasioDisplayProps) {
  const [lightMode, setLightMode] = useState(false);

  useEffect(() => {
    if (lightMode) {
      setTimeout(() => setLightMode(false), 6000);
    }
  }, [lightMode]);

  return (
    <View style={[styles.displayFrame, { backgroundColor: lightMode ? '#39FF14' : palette.displayFrame }]} testID="casio-display-panel">
      <View style={[styles.displayInner, { backgroundColor: palette.displayBackground }]}> 
        <View style={styles.rowBetween}>
          <Text style={[styles.microLabel, { color: palette.microText }]}>{topLeftText}</Text>
          <Text style={[styles.microLabel, { color: palette.microText }]}>{topCenterText}</Text>
          <Text style={[styles.microLabel, { color: palette.microText }]}>{topRightText}</Text>
        </View>

        <View style={styles.mainBlock}>
          <Text style={[styles.timeText, { color: palette.displayText }]} testID={mainTextTestID}>
            {mainText}
          </Text>
          <Text style={[styles.helperText, { color: palette.microText }]} testID={helperTextTestID}>
            {helperText ?? ' '}
          </Text>
        </View>

        <View style={styles.rowBetween}>
          <Text style={[styles.smallLabel, { color: palette.microText }]}>{bottomLeftText}</Text>
          <Text style={[styles.smallLabel, { color: palette.microText }]}>{bottomCenterText}</Text>
          <Text style={[styles.smallLabel, { color: palette.microText }]}>{bottomRightText}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  displayFrame: {
    borderRadius: 12,
    padding: spacing.xs,
  },
  displayInner: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(20, 20, 20, 0.4)',
    minHeight: 160,
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  mainBlock: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    flex: 1,
  },
  microLabel: {
    ...typography.microLabel,
  },
  timeText: {
    ...typography.displayLarge,
    textAlign: 'center',
  },
  helperText: {
    ...typography.microLabel,
    minHeight: 14,
    textAlign: 'center',
  },
  smallLabel: {
    ...typography.displaySmall,
  },
});