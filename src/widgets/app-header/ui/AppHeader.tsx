import { ChevronLeft } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

import { useUserStore } from '@entities/user';
import { ROUTES } from '@shared/config';
import { useTelegram } from '@shared/hooks';
import { Avatar } from '@shared/ui';

import styles from './AppHeader.module.css';

const DETAIL_PREFIXES = ['/master/', '/booking/', '/m/services/new', '/m/services/'];

const isDetailRoute = (pathname: string): boolean => {
  if (pathname.startsWith('/master/')) {
    return true;
  }
  if (pathname.startsWith('/booking/')) {
    return true;
  }
  if (pathname === '/m/services/new') {
    return true;
  }
  if (/^\/m\/services\/[^/]+$/.test(pathname) && pathname !== '/m/services') {
    return true;
  }
  return DETAIL_PREFIXES.includes(pathname);
};

export const AppHeader = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useUserStore((state) => state.user);
  const { isInTelegram } = useTelegram();

  const showBack = isDetailRoute(location.pathname);
  const isOnProfile =
    location.pathname === ROUTES.PROFILE || location.pathname === ROUTES.CABINET_PROFILE;

  // In Telegram, native BackButton handles back; hide our arrow there.
  const renderBack = showBack && !isInTelegram;
  const fullName = user ? [user.firstName, user.lastName].filter(Boolean).join(' ') : '';

  return (
    <header className={styles.header}>
      <div className={styles.left}>
        {renderBack ? (
          <button
            type="button"
            aria-label="Назад"
            className={styles.iconButton}
            onClick={() => navigate(-1)}
          >
            <ChevronLeft size={20} strokeWidth={1.8} />
          </button>
        ) : (
          <span className={styles.brand}>Slotix</span>
        )}
      </div>

      <div className={styles.right}>
        <button
          type="button"
          aria-label="Профиль"
          className={styles.avatarButton}
          onClick={() => navigate(ROUTES.PROFILE)}
          disabled={isOnProfile}
        >
          <Avatar name={fullName || '?'} size={32} />
        </button>
      </div>
    </header>
  );
};
