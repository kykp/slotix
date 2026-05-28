import { useBookingStore } from '@entities/booking';
import { useTelegram } from '@shared/hooks';

interface UseCancelBooking {
  cancel: (bookingId: string) => void;
}

export const useCancelBooking = (): UseCancelBooking => {
  const cancelBooking = useBookingStore((state) => state.actions.cancelBooking);
  const { hapticNotification } = useTelegram();

  const cancel = (bookingId: string) => {
    cancelBooking(bookingId);
    hapticNotification('warning');
  };

  return { cancel };
};
