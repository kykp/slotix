import { ChevronRight, Clock, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import { useServicesByMaster, type Service } from '@entities/service';
import { useCurrentMaster } from '@features/switch-to-master';
import { ROUTES } from '@shared/config';
import { formatDuration, formatPrice } from '@shared/lib';
import { Button } from '@shared/ui';

import styles from './MasterServicesPage.module.css';

export const MasterServicesPage = () => {
  const navigate = useNavigate();
  const { masterId } = useCurrentMaster();
  const services = useServicesByMaster(masterId ?? '');

  const handleAdd = () => {
    navigate(ROUTES.CABINET_SERVICE_NEW);
  };

  const handleEdit = (service: Service) => {
    navigate(`/m/services/${service.id}`);
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Услуги</h1>
        <span className={styles.count}>{services.length}</span>
      </header>

      <Button leftIcon={<Plus size={18} strokeWidth={1.8} />} fullWidth onClick={handleAdd}>
        Добавить услугу
      </Button>

      {services.length === 0 ? (
        <div className={styles.empty}>
          <p className={styles.emptyTitle}>Услуги ещё не добавлены</p>
          <p className={styles.emptyHint}>
            Создайте первую услугу — клиенты увидят её в вашем профиле.
          </p>
        </div>
      ) : (
        <ul className={styles.list}>
          {services.map((service) => (
            <li key={service.id}>
              <button
                type="button"
                className={styles.item}
                onClick={() => handleEdit(service)}
              >
                <div className={styles.itemBody}>
                  <span className={styles.itemTitle}>{service.title}</span>
                  <span className={styles.itemMeta}>
                    <Clock size={12} strokeWidth={1.8} />
                    {formatDuration(service.durationMinutes)}
                  </span>
                </div>
                <div className={styles.itemTail}>
                  <span className={styles.itemPrice}>
                    {formatPrice(service.priceAmount, { currency: service.priceCurrency })}
                  </span>
                  <ChevronRight size={18} strokeWidth={1.8} className={styles.chevron} />
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
