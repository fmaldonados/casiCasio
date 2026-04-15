import { Platform } from 'react-native';

const monoFamily = Platform.select({
  ios: 'Menlo',
  android: 'monospace',
  default: 'Courier New',
});

const displayNumberFamily = 'Digital7';

export const typography = {
  displayLarge: {
    fontFamily: displayNumberFamily,
    fontSize: 54,
    letterSpacing: 2.5,
    fontWeight: '400' as const,
  },
  displaySmall: {
    fontFamily: monoFamily,
    fontSize: 16,
    letterSpacing: 1,
    fontWeight: '700' as const,
  },
  microLabel: {
    fontFamily: monoFamily,
    fontSize: 11,
    letterSpacing: 0.6,
    fontWeight: '600' as const,
    textTransform: 'uppercase' as const,
  },
};
