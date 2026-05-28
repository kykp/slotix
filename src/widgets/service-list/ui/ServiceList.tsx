import { ChevronRight, Clock } from 'lucide-react';

import type { Service } from '@entities/service';
import { formatDuration, formatPrice } from '@shared/lib';

import styles from './ServiceList.module.css';

interface ServiceListProps {
  services: Service[];
  onSelect?: (service: Service) => void;
}

export const ServiceList = ({ services, onSelect }: ServiceListProps) => {
  if (services.length === 0) {
    return <p className={styles.empty}>У мастера пока нет добавленных услуг.</p>;
  }

  return (
    <ul className={styles.list}>
      {services.map((service) => (
        <li key={service.id}>
          <button
            type="button"
            className={styles.item}
            onClick={() => onSelect?.(service)}
          >
            <div className={styles.body}>
              <span className={styles.title}>{service.title}</span>
              {service.description ? (
                <span className={styles.description}>{service.description}</span>
              ) : null}
              <span className={styles.duration}>
                <Clock size={12} strokeWidth={1.8} />
                {formatDuration(service.durationMinutes)}
              </span>
            </div>
            <div className={styles.tail}>
              <span className={styles.price}>
                {formatPrice(service.priceAmount, { currency: service.priceCurrency })}
              </span>
              <ChevronRight
                size={18}
                strokeWidth={1.8}
                className={styles.chevron}
              />
            </div>
          </button>
        </li>
      ))}
    </ul>
  );
};
