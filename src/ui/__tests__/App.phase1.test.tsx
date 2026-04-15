import { act, fireEvent, render, screen } from '@testing-library/react-native';

import App from '../../../App';
import { lightDurationMs } from '../../theme/colors';

describe('Phase 1 Casio shell', () => {
  it('renders base components without crashing', async () => {
    render(<App />);

    await act(async () => {});

    expect(screen.getByText('CASIO')).toBeTruthy();
    expect(screen.getByText('CHRONO ALARM')).toBeTruthy();
    expect(screen.getByTestId('casio-display-panel')).toBeTruthy();
    expect(screen.getByTestId('btn-light')).toBeTruthy();
  });

  it('toggles LIGHT state and resets after timeout', async () => {
    jest.useFakeTimers();

    render(<App />);

    await act(async () => {});

    expect(screen.getByText('LIGHT OFF')).toBeTruthy();

    fireEvent.press(screen.getByTestId('btn-light'));

    expect(screen.getByText('LIGHT ON')).toBeTruthy();

    act(() => {
      jest.advanceTimersByTime(lightDurationMs + 1);
    });

    expect(screen.getByText('LIGHT OFF')).toBeTruthy();

    jest.useRealTimers();
  });
});
