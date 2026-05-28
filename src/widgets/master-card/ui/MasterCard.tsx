import { Clock } from 'lucide-react';

import { MasterMeta, type Master } from '@entities/master';
import { Avatar, Card } from '@shared/ui';

import styles from './MasterCard.module.css';

interface MasterCardProps {
  master: Master;
  onClick?: (master: Master) => void;
  showRating?: boolean;
}

export const MasterCard = ({ master, onClick, showRating = true }: MasterCardProps) => {
  return (
    <Card interactive onClick={() => onClick?.(master)} className={styles.card}>
      <Avatar name={master.name} src={master.avatarUrl} size={52} />
      <div className={styles.body}>
        <div className={styles.head}>
          <span className={styles.name}>{master.name}</span>
          {showRating ? (
            <MasterMeta rating={master.rating} reviewsCount={master.reviewsCount} />
          ) : null}
        </div>
        <span className={styles.specialization}>{master.specialization}</span>
        {master.nextAvailableSlot ? (
          <span className={styles.slot}>
            <Clock size={13} strokeWidth={1.8} />
            {master.nextAvailableSlot}
          </span>
        ) : null}
      </div>
    </Card>
  );
};
