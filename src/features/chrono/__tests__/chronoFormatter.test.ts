import { formatChronoDisplay } from '../chronoFormatter';

describe('chronoFormatter', () => {
  it('formats elapsed milliseconds into mm:ss.t', () => {
    const display = formatChronoDisplay(93_420);

    expect(display.mainText).toBe('01:33.4');
    expect(display.helperText).toBe('93420 ms');
  });

  it('rounds visual fraction and carries into next second when needed', () => {
    expect(formatChronoDisplay(1_949).mainText).toBe('00:01.9');
    expect(formatChronoDisplay(1_950).mainText).toBe('00:02.0');
    expect(formatChronoDisplay(59_950).mainText).toBe('01:00.0');
  });

  it('keeps zero baseline stable', () => {
    expect(formatChronoDisplay(0).mainText).toBe('00:00.0');
  });
});
