export type CasioPalette = {
  appBackground: string;
  shellOuter: string;
  shellInner: string;
  shellBorder: string;
  displayFrame: string;
  displayBackground: string;
  displayText: string;
  microText: string;
  buttonBody: string;
  buttonText: string;
  glow: string;
};

export const lightDurationMs = 6000;

export const normalPalette: CasioPalette = {
  appBackground: '#1f2f2f',
  shellOuter: '#5f6667',
  shellInner: '#969d9f',
  shellBorder: '#2f3536',
  displayFrame: '#2d3f39',
  displayBackground: '#b8cc9d',
  displayText: '#0e1813',
  microText: '#1f2a27',
  buttonBody: '#464c4d',
  buttonText: '#f2f2f2',
  glow: 'rgba(190, 220, 170, 0.14)',
};

export const lightPalette: CasioPalette = {
  appBackground: '#d4e2d5',
  shellOuter: '#768081',
  shellInner: '#a9b3b5',
  shellBorder: '#3a4445',
  displayFrame: '#2d3f39',
  displayBackground: '#dceec4',
  displayText: '#07120d',
  microText: '#16201d',
  buttonBody: '#4e5557',
  buttonText: '#ffffff',
  glow: 'rgba(225, 255, 196, 0.46)',
};
