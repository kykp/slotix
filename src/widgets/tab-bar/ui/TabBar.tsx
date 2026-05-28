import { CalendarDays, Heart, HomeIcon, User, type LucideIcon } from 'lucide-react';
import { NavLink } from 'react-router-dom';

import { ROUTES } from '@shared/config';
import { useTelegram } from '@shared/hooks';
import { cn } from '@shared/lib';

import styles from './TabBar.module.css';

interface TabItem {
  to: string;
  label: string;
  Icon: LucideIcon;
}

const TABS: TabItem[] = [
  { to: ROUTES.HOME, label: 'Главная', Icon: HomeIcon },
  { to: ROUTES.FAVORITES, label: 'Избранные', Icon: Heart },
  { to: ROUTES.MY_BOOKINGS, label: 'Записи', Icon: CalendarDays },
  { to: ROUTES.PROFILE, label: 'Профиль', Icon: User },
];

export const TabBar = () => {
  const { hapticSelection } = useTelegram();

  return (
    <nav className={styles.tabBar}>
      {TABS.map(({ to, label, Icon }) => (
        <NavLink
          key={to}
          to={to}
          end
          onClick={hapticSelection}
          className={({ isActive }) => cn(styles.tab, { [styles.active!]: isActive })}
        >
          <Icon size={22} strokeWidth={1.8} />
          <span className={styles.label}>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
};
