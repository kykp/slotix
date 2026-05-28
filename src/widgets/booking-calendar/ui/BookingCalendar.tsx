import { useTelegram } from '@shared/hooks';
import { cn, formatWeekday } from '@shared/lib';

import styles from './BookingCalendar.module.css';

interface BookingCalendarProps {
  days: Date[];
  selectedIso: string | null;
  onSelect: (date: Date) => void;
}

const MONTH_FORMATTER = new Intl.DateTimeFormat('ru-RU', { month: 'short' });

const isoDay = (date: Date): string => date.toISOString().slice(0, 10);

export const BookingCalendar = ({ days, selectedIso, onSelect }: BookingCalendarProps) => {
  const { hapticSelection } = useTelegram();

  const handleClick = (day: Date) => {
    hapticSelection();
    onSelect(day);
  };

  return (
    <ul className={styles.calendar}>
      {days.map((day, index) => {
        const key = isoDay(day);
        const isActive = key === selectedIso;
        const showMonth = index === 0 || day.getDate() === 1;

        return (
          <li key={key} className={styles.item}>
            <button
              type="button"
              onClick={() => handleClick(day)}
              className={cn(styles.day, { [styles.active!]: isActive })}
            >
              <span className={styles.weekday}>{formatWeekday(day)}</span>
              <span className={styles.dayNumber}>{day.getDate()}</span>
              <span className={styles.month}>
                {showMonth ? MONTH_FORMATTER.format(day) : ' '}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
};
