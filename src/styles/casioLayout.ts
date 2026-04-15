export type CasioLayout = {
  isLandscape: boolean;
  backgroundPadding: number;
  shellMaxWidth: number;
  shellRadius: number;
  shellPadding: number;
  innerPadding: number;
  displayMinHeight: number;
  buttonGap: number;
};

export function getCasioLayout(width: number, height: number): CasioLayout {
  const shortestSide = Math.min(width, height);
  const isLandscape = width > height;
  const compact = shortestSide < 360;

  return {
    isLandscape,
    backgroundPadding: compact ? 10 : isLandscape ? 16 : 24,
    shellMaxWidth: compact ? 420 : isLandscape ? 700 : 560,
    shellRadius: compact ? 18 : 24,
    shellPadding: compact ? 8 : 10,
    innerPadding: compact ? 12 : 18,
    displayMinHeight: compact ? 130 : 160,
    buttonGap: compact ? 8 : 10,
  };
}
