import { CalendarClock, Package, Wallet } from 'lucide-react';
import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  selectBookingsByMaster,
  useBookingStore,
  type Booking,
} from '@entities/booking';
import { useCurrentMaster } from '@features/switch-to-master';
import { ROUTES } from '@shared/config';
import { formatPrice, formatTime } from '@shared/lib';
import { Avatar, Button, Card, SectionHeader } from '@shared/ui';

import styles from './MasterDashboardPage.module.css';

const startOfDay = (date: Date) => {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
};

const endOfDay = (date: Date) => {
  const next = new Date(date);
  next.setHours(23, 59, 59, 999);
  return next;
};

const isWithin = (booking: Booking, from: Date, to: Date): boolean => {
  if (booking.status === 'cancelled') {
    return false;
  }
  const ts = new Date(booking.startsAt).getTime();
  return ts >= from.getTime() && ts <= to.getTime();
};

export const MasterDashboardPage = () => {
  const navigate = useNavigate();
  const { master, masterId } = useCurrentMaster();
  const bookings = useBookingStore(selectBookingsByMaster(masterId));

  const stats = useMemo(() => {
    const now = new Date();
    const todayStart = startOfDay(now);
    const todayEnd = endOfDay(now);
    const weekEnd = new Date(todayStart);
    weekEnd.setDate(weekEnd.getDate() + 7);

    const today = bookings.filter((b) => isWithin(b, todayStart, todayEnd));
    const week = bookings.filter((b) => isWithin(b, todayStart, weekEnd));
    const upcoming = bookings
      .filter((b) => b.status !== 'cancelled' && new Date(b.startsAt).getTime() > now.getTime())
      .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());

    const weekRevenue = week.reduce((sum, b) => sum + b.priceAmount, 0);

    return { today, weekCount: week.length, weekRevenue, upcoming };
  }, [bookings]);

  if (!master) {
    return (
      <div className={styles.page}>
        <div className={styles.onboarding}>
          <h1 className={styles.onboardingTitle}>Стать мастером</h1>
          <p className={styles.onboardingHint}>
            Чтобы зайти в кабинет, сначала активируйте профиль мастера в настройках клиента.
          </p>
          <Button onClick={() => navigate(ROUTES.PROFILE)}>Перейти в профиль</Button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <Avatar name={master.name} src={master.avatarUrl} size={56} />
        <div className={styles.heroBody}>
          <span className={styles.heroHint}>Кабинет мастера</span>
          <h1 className={styles.heroName}>{master.name}</h1>
        </div>
      </header>

      <section className={styles.statsGrid}>
        <Card className={styles.statCard}>
          <span className={styles.statIcon}>
            <CalendarClock size={20} strokeWidth={1.8} />
          </span>
          <span className={styles.statValue}>{stats.today.length}</span>
          <span className={styles.statLabel}>Сегодня</span>
        </Card>
        <Card className={styles.statCard}>
          <span className={styles.statIcon}>
            <Package size={20} strokeWidth={1.8} />
          </span>
          <span className={styles.statValue}>{stats.weekCount}</span>
          <span className={styles.statLabel}>За 7 дней</span>
        </Card>
        <Card className={styles.statCard}>
          <span className={styles.statIcon}>
            <Wallet size={20} strokeWidth={1.8} />
          </span>
          <span className={styles.statValue}>
            {formatPrice(stats.weekRevenue, { currency: 'RUB' })}
          </span>
          <span className={styles.statLabel}>Выручка нед.</span>
        </Card>
      </section>

      <section className={styles.section}>
        <SectionHeader
          title="Сегодня"
          action={
            <button
              type="button"
              className={styles.linkButton}
              onClick={() => navigate(ROUTES.CABINET_BOOKINGS)}
            >
              Все записи
            </button>
          }
        />
        {stats.today.length === 0 ? (
          <Card className={styles.empty}>На сегодня записей нет.</Card>
        ) : (
          <ul className={styles.todayList}>
            {stats.today
              .sort(
                (a, b) =>
                  new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime(),
              )
              .map((booking) => (
                <li key={booking.id} className={styles.todayRow}>
                  <span className={styles.todayTime}>{formatTime(booking.startsAt)}</span>
                  <span className={styles.todayService}>
                    {formatPrice(booking.priceAmount, { currency: booking.priceCurrency })}
                  </span>
                </li>
              ))}
          </ul>
        )}
      </section>

      <section className={styles.section}>
        <SectionHeader title="Ближайшие записи" />
        {stats.upcoming.slice(0, 3).length === 0 ? (
          <Card className={styles.empty}>Скоро тут появятся клиенты.</Card>
        ) : (
          <ul className={styles.todayList}>
            {stats.upcoming.slice(0, 3).map((booking) => (
              <li key={booking.id} className={styles.todayRow}>
                <span className={styles.todayTime}>
                  {new Date(booking.startsAt).toLocaleDateString('ru-RU', {
                    day: 'numeric',
                    month: 'short',
                  })}{' '}
                  · {formatTime(booking.startsAt)}
                </span>
                <span className={styles.todayService}>
                  {formatPrice(booking.priceAmount, { currency: booking.priceCurrency })}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <button
        type="button"
        className={styles.exitLink}
        onClick={() => navigate(ROUTES.HOME)}
      >
        Вернуться к клиентскому виду
      </button>
    </div>
  );
};
