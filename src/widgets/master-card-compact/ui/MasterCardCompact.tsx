import { Star } from 'lucide-react';
import type { ReactNode } from 'react';

import type { Master } from '@entities/master';
import { Avatar } from '@shared/ui';

import styles from './MasterCardCompact.module.css';

interface MasterCardCompactProps {
  master: Master;
  onClick?: (master: Master) => void;
  badge?: ReactNode;
}

export const MasterCardCompact = ({ master, onClick, badge }: MasterCardCompactProps) => {
  return (
    <button
      type="button"
      className={styles.card}
      onClick={() => onClick?.(master)}
    >
      <Avatar name={master.name} src={master.avatarUrl} size={56} />
      <span className={styles.name}>{master.name}</span>
      <span className={styles.subtitle}>{master.specialization}</span>
      {badge ? <span className={styles.badge}>{badge}</span> : null}
    </button>
  );
};

interface RatingBadgeProps {
  rating: number;
}

export const RatingBadge = ({ rating }: RatingBadgeProps) => (
  <span className={styles.ratingBadge}>
    <Star size={11} fill="currentColor" strokeWidth={0} />
    {rating.toFixed(1)}
  </span>
);
