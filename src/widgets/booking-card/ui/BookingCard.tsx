import { Clock } from 'lucide-react';

import type { Booking } from '@entities/booking';
import { selectMasterById, useMasterStore } from '@entities/master';
import { useServiceById } from '@entities/service';
import {
  cn,
  formatBookingDateTime,
  formatDuration,
  formatPrice,
} from '@shared/lib';
import { Avatar, Badge, Card } from '@shared/ui';

import styles from './BookingCard.module.css';

interface BookingCardProps {
  booking: Booking;
  onOpen?: (booking: Booking) => void;
  onCancel?: (booking: Booking) => void;
  canCancel?: boolean;
}

const STATUS_TONE = {
  pending: 'neutral',
  confirmed: 'accent',
  completed: 'success',
  cancelled: 'destructive',
} as const;

const STATUS_LABEL = {
  pending: 'Ожидает',
  confirmed: 'Подтверждено',
  completed: 'Завершено',
  cancelled: 'Отменено',
} as const;

export const BookingCard = ({ booking, onOpen, onCancel, canCancel = false }: BookingCardProps) => {
  const master = useMasterStore(selectMasterById(booking.masterId));
  const service = useServiceById(booking.serviceId);

  const handleCardClick = () => onOpen?.(booking);
  const handleCancel = (event: React.MouseEvent) => {
    event.stopPropagation();
    onCancel?.(booking);
  };

  const masterName = master?.name ?? 'Мастер удалён';
  const serviceTitle = service?.title ?? 'Услуга удалена';

  return (
    <Card
      interactive={Boolean(onOpen)}
      onClick={onOpen ? handleCardClick : undefined}
      className={cn(styles.card, { [styles.dimmed!]: booking.status === 'cancelled' })}
    >
      <div className={styles.head}>
        <Avatar name={masterName} src={master?.avatarUrl} size={40} />
        <div className={styles.headBody}>
          <span className={styles.masterName}>{masterName}</span>
          {master ? (
            <span className={styles.specialization}>{master.specialization}</span>
          ) : null}
        </div>
        <Badge tone={STATUS_TONE[booking.status]}>{STATUS_LABEL[booking.status]}</Badge>
      </div>

      <div className={styles.body}>
        <span className={styles.service}>{serviceTitle}</span>
        <div className={styles.metaRow}>
          <span className={styles.time}>{formatBookingDateTime(booking.startsAt)}</span>
          {service ? (
            <span className={styles.duration}>
              <Clock size={12} strokeWidth={1.8} />
              {formatDuration(service.durationMinutes)}
            </span>
          ) : null}
        </div>
      </div>

      <div className={styles.footer}>
        <span className={styles.price}>
          {formatPrice(booking.priceAmount, { currency: booking.priceCurrency })}
        </span>
        {canCancel ? (
          <button type="button" className={styles.cancelButton} onClick={handleCancel}>
            Отменить
          </button>
        ) : null}
      </div>
    </Card>
  );
};
