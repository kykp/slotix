import { Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  selectBookingsByUser,
  useBookingStore,
  type Booking,
} from '@entities/booking';
import { type MasterCategory } from '@entities/master';
import { useUserStore } from '@entities/user';
import { ROUTES } from '@shared/config';
import { Input, SectionHeader } from '@shared/ui';
import { BookingCard } from '@widgets/booking-card';
import { CategoryGrid } from '@widgets/category-grid';

import styles from './HomePage.module.css';

export const HomePage = () => {
  const navigate = useNavigate();
  const userId = useUserStore((state) => state.user?.id);
  const myBookings = useBookingStore(selectBookingsByUser(userId));

  const [query, setQuery] = useState('');

  const nextBooking = useMemo<Booking | undefined>(() => {
    const now = Date.now();
    return [...myBookings]
      .filter((booking) => booking.status !== 'cancelled' && new Date(booking.startsAt).getTime() > now)
      .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime())[0];
  }, [myBookings]);

  const handleSelectCategory = (next: MasterCategory) => {
    navigate(`${ROUTES.SEARCH}?category=${next}`);
  };

  const handleMore = () => {
    navigate(ROUTES.SEARCH);
  };

  const handleSubmitSearch = () => {
    const trimmed = query.trim();
    if (trimmed) {
      navigate(`${ROUTES.SEARCH}?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate(ROUTES.SEARCH);
    }
  };

  return (
    <div className={styles.page}>
      <Input
        placeholder="Имя мастера или услуга"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            handleSubmitSearch();
          }
        }}
        leftIcon={<Search size={18} strokeWidth={1.8} />}
      />

      <section className={styles.section}>
        <SectionHeader title="Категории" />
        <CategoryGrid onSelect={handleSelectCategory} onMore={handleMore} />
      </section>

      {nextBooking ? (
        <section className={styles.section}>
          <SectionHeader
            title="Ваша запись"
            action={
              <button
                type="button"
                className={styles.linkButton}
                onClick={() => navigate(ROUTES.MY_BOOKINGS)}
              >
                Все
              </button>
            }
          />
          <BookingCard booking={nextBooking} onOpen={() => navigate(ROUTES.MY_BOOKINGS)} />
        </section>
      ) : null}
    </div>
  );
};
