import { Star } from 'lucide-react';

import { cn } from '@shared/lib';

import styles from './MasterMeta.module.css';

interface MasterMetaProps {
  rating: number;
  reviewsCount: number;
  className?: string;
}

export const MasterMeta = ({ rating, reviewsCount, className }: MasterMetaProps) => {
  return (
    <span className={cn(styles.meta, className)}>
      <Star size={13} fill="currentColor" strokeWidth={0} className={styles.star} />
      <span className={styles.rating}>{rating.toFixed(1)}</span>
      <span className={styles.reviews}>· {reviewsCount}</span>
    </span>
  );
};
