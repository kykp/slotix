import { Heart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import {
  selectFavoriteMasters,
  useMasterStore,
  type Master,
} from '@entities/master';
import { ROUTES } from '@shared/config';
import { Button } from '@shared/ui';
import { MasterCard } from '@widgets/master-card';

import styles from './FavoritesPage.module.css';

export const FavoritesPage = () => {
  const navigate = useNavigate();
  const favorites = useMasterStore(selectFavoriteMasters);

  const handleOpenMaster = (master: Master) => {
    navigate(`/master/${master.id}`);
  };

  if (favorites.length === 0) {
    return (
      <div className={styles.page}>
        <header className={styles.header}>
          <h1 className={styles.title}>Избранные</h1>
        </header>
        <div className={styles.empty}>
          <div className={styles.emptyIcon}>
            <Heart size={28} strokeWidth={1.6} />
          </div>
          <h2 className={styles.emptyTitle}>Пока никого нет</h2>
          <p className={styles.emptyHint}>
            Сохраняйте понравившихся мастеров — они появятся здесь.
          </p>
          <Button onClick={() => navigate(ROUTES.HOME)}>Найти мастера</Button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Избранные</h1>
        <span className={styles.count}>{favorites.length}</span>
      </header>
      <div className={styles.list}>
        {favorites.map((master) => (
          <MasterCard
            key={master.id}
            master={master}
            onClick={handleOpenMaster}
            showRating={false}
          />
        ))}
      </div>
      <p className={styles.tip}>
        Чтобы убрать мастера из избранного, откройте профиль и нажмите на сердечко.
      </p>
    </div>
  );
};
