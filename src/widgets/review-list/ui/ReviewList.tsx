import { Star } from 'lucide-react';

import type { Review } from '@entities/review';
import { formatShortDate } from '@shared/lib';
import { Avatar, Card } from '@shared/ui';

import styles from './ReviewList.module.css';

interface ReviewListProps {
  reviews: Review[];
  limit?: number;
}

const Rating = ({ value }: { value: number }) => {
  return (
    <span className={styles.rating} aria-label={`${value} из 5`}>
      {Array.from({ length: 5 }).map((_, index) => (
        <Star
          key={index}
          size={12}
          strokeWidth={0}
          fill="currentColor"
          className={index < value ? styles.starActive : styles.starInactive}
        />
      ))}
    </span>
  );
};

export const ReviewList = ({ reviews, limit }: ReviewListProps) => {
  if (reviews.length === 0) {
    return <p className={styles.empty}>Пока нет отзывов.</p>;
  }

  const items = limit ? reviews.slice(0, limit) : reviews;

  return (
    <div className={styles.list}>
      {items.map((review) => (
        <Card key={review.id} className={styles.review}>
          <div className={styles.head}>
            <Avatar name={review.authorName} size={36} />
            <div className={styles.author}>
              <span className={styles.name}>{review.authorName}</span>
              <span className={styles.date}>{formatShortDate(review.createdAt)}</span>
            </div>
            <Rating value={review.rating} />
          </div>
          {review.comment ? <p className={styles.comment}>{review.comment}</p> : null}
        </Card>
      ))}
    </div>
  );
};
