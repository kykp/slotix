import { Heart, MapPin, Star } from 'lucide-react';
import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';

import {
  selectIsFavorite,
  selectMasterById,
  useMasterStore,
} from '@entities/master';
import { useServicesByMaster, type Service } from '@entities/service';
import { selectReviewsByMaster } from '@entities/review';
import { useToggleFavorite } from '@features/toggle-favorite';
import { ROUTES } from '@shared/config';
import {
  useTelegram,
  useTelegramBackButton,
  useTelegramMainButton,
} from '@shared/hooks';
import { cn } from '@shared/lib';
import { Avatar, Button, SectionHeader } from '@shared/ui';
import { ReviewList } from '@widgets/review-list';
import { ServiceList } from '@widgets/service-list';

import styles from './MasterProfilePage.module.css';

const REVIEW_PREVIEW_LIMIT = 3;

export const MasterProfilePage = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { isInTelegram, hapticImpact, hapticSelection } = useTelegram();

  const master = useMasterStore(selectMasterById(id));
  const isFavorite = useMasterStore(selectIsFavorite(id ?? ''));
  const { toggle: toggleFavorite } = useToggleFavorite();
  const services = useServicesByMaster(id ?? '');

  const [showAllReviews, setShowAllReviews] = useState(false);

  const handleBook = () => {
    if (!master) {
      return;
    }
    hapticImpact('medium');
    navigate(`/booking/${master.id}`);
  };

  useTelegramBackButton(() => navigate(-1));
  useTelegramMainButton({
    text: 'Записаться',
    onClick: handleBook,
    visible: Boolean(master),
  });

  if (!id) {
    return <Navigate to={ROUTES.HOME} replace />;
  }

  if (!master) {
    return (
      <div className={styles.page}>
        <div className={styles.notFound}>
          <h2 className={styles.notFoundTitle}>Мастер не найден</h2>
          <p className={styles.notFoundHint}>
            Возможно, профиль был удалён или ссылка устарела.
          </p>
          <Button onClick={() => navigate(ROUTES.HOME)}>Вернуться на главную</Button>
        </div>
      </div>
    );
  }

  const reviews = selectReviewsByMaster(master.id);
  const visibleReviews = showAllReviews ? reviews : reviews.slice(0, REVIEW_PREVIEW_LIMIT);
  const hasMoreReviews = reviews.length > REVIEW_PREVIEW_LIMIT;

  const handleSelectService = (service: Service) => {
    hapticSelection();
    navigate(`/booking/${master.id}?serviceId=${service.id}`);
  };

  const handleToggleFavorite = () => {
    toggleFavorite(master.id);
  };

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <button
          type="button"
          aria-label={isFavorite ? 'Убрать из избранного' : 'В избранное'}
          className={cn(styles.fav, { [styles.favActive!]: isFavorite })}
          onClick={handleToggleFavorite}
        >
          <Heart
            size={20}
            strokeWidth={1.8}
            fill={isFavorite ? 'currentColor' : 'none'}
          />
        </button>
        <Avatar name={master.name} src={master.avatarUrl} size={96} />
        <h1 className={styles.name}>{master.name}</h1>
        <p className={styles.specialization}>{master.specialization}</p>
        <div className={styles.metaRow}>
          <span className={styles.rating}>
            <Star size={14} fill="currentColor" strokeWidth={0} className={styles.star} />
            <span className={styles.ratingValue}>{master.rating.toFixed(1)}</span>
            <span className={styles.ratingCount}>· {master.reviewsCount} отзывов</span>
          </span>
          {master.city ? (
            <span className={styles.city}>
              <MapPin size={13} strokeWidth={1.8} />
              {master.city}
            </span>
          ) : null}
        </div>
      </section>

      <section className={styles.section}>
        <SectionHeader title="Услуги" />
        <ServiceList services={services} onSelect={handleSelectService} />
      </section>

      <section className={styles.section}>
        <SectionHeader
          title="Отзывы"
          action={
            hasMoreReviews && !showAllReviews ? (
              <button
                type="button"
                className={styles.linkButton}
                onClick={() => setShowAllReviews(true)}
              >
                Все · {reviews.length}
              </button>
            ) : undefined
          }
        />
        <ReviewList reviews={visibleReviews} />
      </section>

      {isInTelegram ? null : (
        <div className={styles.bottomBar}>
          <Button size="lg" fullWidth onClick={handleBook}>
            Записаться
          </Button>
        </div>
      )}
    </div>
  );
};
