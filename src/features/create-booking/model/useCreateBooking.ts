import { useNavigate } from 'react-router-dom';

import { useBookingStore, type Booking } from '@entities/booking';
import type { Master } from '@entities/master';
import type { Service } from '@entities/service';
import { useUserStore } from '@entities/user';
import { ROUTES } from '@shared/config';
import { useTelegram } from '@shared/hooks';

interface BookInput {
  master: Master;
  service: Service;
  startsAt: string;
}

interface UseCreateBooking {
  create: (input: BookInput) => Booking | null;
}

export const useCreateBooking = (): UseCreateBooking => {
  const createBooking = useBookingStore((state) => state.actions.createBooking);
  const user = useUserStore((state) => state.user);
  const { hapticNotification } = useTelegram();
  const navigate = useNavigate();

  const create = ({ master, service, startsAt }: BookInput): Booking | null => {
    if (!user) {
      return null;
    }

    const start = new Date(startsAt);
    const end = new Date(start.getTime() + service.durationMinutes * 60_000);

    const booking = createBooking({
      masterId: master.id,
      serviceId: service.id,
      userId: user.id,
      startsAt: start.toISOString(),
      endsAt: end.toISOString(),
      priceAmount: service.priceAmount,
      priceCurrency: service.priceCurrency,
    });

    hapticNotification('success');
    navigate(ROUTES.MY_BOOKINGS);
    return booking;
  };

  return { create };
};
