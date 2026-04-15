import { act, fireEvent, render, screen } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';

import App from '../../../App';
import { resetAppStoreForTests } from '../../store/useAppStore';

describe('Phase 3 alarm mode', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    resetAppStoreForTests();
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);
    (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);
    (Notifications.getPermissionsAsync as jest.Mock).mockResolvedValue({ granted: false, canAskAgain: true });
    (Notifications.requestPermissionsAsync as jest.Mock).mockResolvedValue({ granted: true });
    (Notifications.scheduleNotificationAsync as jest.Mock).mockResolvedValue('scheduled-id');
  });

  it('navigates to ALARM mode and edits the stored time', async () => {
    render(<App />);

    await act(async () => {});

    fireEvent.press(screen.getByTestId('btn-mode'));

    expect(screen.getByText('DAILY')).toBeTruthy();
    expect(screen.getByTestId('alarm-time').props.children).toBe('07:00');

    fireEvent.press(screen.getByTestId('btn-adjust'));
    fireEvent.press(screen.getByTestId('btn-start-stop'));
    fireEvent.press(screen.getByTestId('btn-adjust'));
    fireEvent.press(screen.getByTestId('btn-start-stop'));

    await act(async () => {
      fireEvent.press(screen.getByTestId('btn-adjust'));
    });

    expect(screen.getByTestId('alarm-time').props.children).toBe('08:01');
    expect(AsyncStorage.setItem).toHaveBeenCalled();
  });

  it('toggles alarm ON and OFF from ALARM mode', async () => {
    render(<App />);

    await act(async () => {});

    fireEvent.press(screen.getByTestId('btn-mode'));

    await act(async () => {
      fireEvent.press(screen.getByTestId('btn-start-stop'));
    });

    expect(screen.getByText('ON')).toBeTruthy();
    expect(Notifications.requestPermissionsAsync).toHaveBeenCalled();
    expect(Notifications.scheduleNotificationAsync).toHaveBeenCalled();

    await act(async () => {
      fireEvent.press(screen.getByTestId('btn-start-stop'));
    });

    expect(screen.getByText('OFF')).toBeTruthy();
    expect(Notifications.cancelScheduledNotificationAsync).toHaveBeenCalledWith('scheduled-id');
  });
});