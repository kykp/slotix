import { CalendarPlus } from 'lucide-react';
import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  selectBookingsByUser,
  useBookingStore,
  type Booking,
} from '@entities/booking';
import { useUserStore } from '@entities/user';
import { useCancelBooking } from '@features/cancel-booking';
import { ROUTES } from '@shared/config';
import { Button, SectionHeader } from '@shared/ui';
import { BookingCard } from '@widgets/booking-card';

import styles from './MyBookingsPage.module.css';

const isUpcoming = (booking: Booking): boolean => {
  if (booking.status === 'cancelled' || booking.status === 'completed') {
    return false;
  }
  return new Date(booking.startsAt).getTime() > Date.now();
};

export const MyBookingsPage = () => {
  const navigate = useNavigate();
  const userId = useUserStore((state) => state.user?.id);
  const bookings = useBookingStore(selectBookingsByUser(userId));
  const { cancel } = useCancelBooking();

  const { upcoming, history } = useMemo(() => {
    const upcomingList: Booking[] = [];
    const historyList: Booking[] = [];
    for (const booking of bookings) {
      if (isUpcoming(booking)) {
        upcomingList.push(booking);
      } else {
        historyList.push(booking);
      }
    }
    upcomingList.sort(
      (a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime(),
    );
    historyList.sort(
      (a, b) => new Date(b.startsAt).getTime() - new Date(a.startsAt).getTime(),
    );
    return { upcoming: upcomingList, history: historyList };
  }, [bookings]);

  const handleOpenMaster = (booking: Booking) => {
    navigate(`/master/${booking.masterId}`);
  };

  if (bookings.length === 0) {
    return (
      <div className={styles.page}>
        <header className={styles.header}>
          <h1 className={styles.title}>Мои записи</h1>
        </header>
        <div className={styles.empty}>
          <div className={styles.emptyIcon}>
            <CalendarPlus size={28} strokeWidth={1.6} />
          </div>
          <h2 className={styles.emptyTitle}>Записей пока нет</h2>
          <p className={styles.emptyHint}>
            Выберите мастера и услугу — запись появится здесь.
          </p>
          <Button onClick={() => navigate(ROUTES.HOME)}>Найти мастера</Button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Мои записи</h1>
      </header>

      {upcoming.length > 0 ? (
        <section className={styles.section}>
          <SectionHeader title="Предстоящие" action={`${upcoming.length}`} />
          <div className={styles.list}>
            {upcoming.map((booking) => (
              <BookingCard
                key={booking.id}
                booking={booking}
                canCancel
                onOpen={handleOpenMaster}
                onCancel={(b) => cancel(b.id)}
              />
            ))}
          </div>
        </section>
      ) : null}

      {history.length > 0 ? (
        <section className={styles.section}>
          <SectionHeader title="История" />
          <div className={styles.list}>
            {history.map((booking) => (
              <BookingCard key={booking.id} booking={booking} onOpen={handleOpenMaster} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
};
