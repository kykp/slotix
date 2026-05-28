import { useMemo } from 'react';

import {
  selectBookingsByMaster,
  useBookingStore,
  type Booking,
} from '@entities/booking';
import { useCancelBooking } from '@features/cancel-booking';
import { useCurrentMaster } from '@features/switch-to-master';
import { SectionHeader } from '@shared/ui';
import { BookingCard } from '@widgets/booking-card';

import styles from './MasterBookingsPage.module.css';

const isUpcoming = (booking: Booking): boolean => {
  if (booking.status === 'cancelled' || booking.status === 'completed') {
    return false;
  }
  return new Date(booking.startsAt).getTime() > Date.now();
};

export const MasterBookingsPage = () => {
  const { masterId } = useCurrentMaster();
  const bookings = useBookingStore(selectBookingsByMaster(masterId));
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

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Записи клиентов</h1>
      </header>

      {bookings.length === 0 ? (
        <div className={styles.empty}>
          <p className={styles.emptyTitle}>Пока никто не записан</p>
          <p className={styles.emptyHint}>
            Когда клиенты забронируют услуги, они появятся здесь.
          </p>
        </div>
      ) : (
        <>
          {upcoming.length > 0 ? (
            <section className={styles.section}>
              <SectionHeader title="Предстоящие" action={`${upcoming.length}`} />
              <div className={styles.list}>
                {upcoming.map((booking) => (
                  <BookingCard
                    key={booking.id}
                    booking={booking}
                    canCancel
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
                  <BookingCard key={booking.id} booking={booking} />
                ))}
              </div>
            </section>
          ) : null}
        </>
      )}
    </div>
  );
};
