import { act, fireEvent, render, screen } from '@testing-library/react-native';

import App from '../../../App';
import { resetAppStoreForTests } from '../../store/useAppStore';
import { resetChronoStoreForTests } from '../../store/useChronoStore';

describe('Phase 5 mode navigation and button behavior', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    resetAppStoreForTests();
    resetChronoStoreForTests();
  });

  it('cycles through all modes using MODE button', async () => {
    render(<App />);

    await act(async () => {});

    expect(screen.getByText('24H')).toBeTruthy();

    fireEvent.press(screen.getByTestId('btn-mode'));
    expect(screen.getByText('DAILY')).toBeTruthy();

    fireEvent.press(screen.getByTestId('btn-mode'));
    expect(screen.getByText('1/10S')).toBeTruthy();

    fireEvent.press(screen.getByTestId('btn-mode'));
    expect(screen.getByText('24H')).toBeTruthy();
  });

  it('handles CHRONO start, stop and reset with buttons', async () => {
    jest.useFakeTimers();

    render(<App />);

    await act(async () => {});

    fireEvent.press(screen.getByTestId('btn-mode'));
    fireEvent.press(screen.getByTestId('btn-mode'));

    expect(screen.getByText('READY')).toBeTruthy();
    expect(screen.getByTestId('chrono-time').props.children).toBe('00:00.0');

    fireEvent.press(screen.getByTestId('btn-start-stop'));
    expect(screen.getByText('RUN')).toBeTruthy();

    act(() => {
      jest.advanceTimersByTime(1200);
    });

    fireEvent.press(screen.getByTestId('btn-start-stop'));
    expect(screen.getByText('PAUSE')).toBeTruthy();
    expect(screen.getByTestId('chrono-time').props.children).not.toBe('00:00.0');

    fireEvent.press(screen.getByTestId('btn-adjust'));
    expect(screen.getByText('READY')).toBeTruthy();
    expect(screen.getByTestId('chrono-time').props.children).toBe('00:00.0');

    jest.useRealTimers();
  });
});
