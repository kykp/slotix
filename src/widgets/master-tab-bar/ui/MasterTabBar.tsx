import {
  CalendarClock,
  CalendarDays,
  LayoutDashboard,
  Package,
  Settings,
} from 'lucide-react';
import type { ComponentType } from 'react';
import { NavLink } from 'react-router-dom';

import { ROUTES } from '@shared/config';
import { useTelegram } from '@shared/hooks';
import { cn } from '@shared/lib';

import styles from './MasterTabBar.module.css';

interface TabItem {
  to: string;
  label: string;
  Icon: ComponentType<{ size?: number; strokeWidth?: number }>;
  end?: boolean;
}

const TABS: TabItem[] = [
  { to: ROUTES.CABINET, label: 'Дашборд', Icon: LayoutDashboard, end: true },
  { to: ROUTES.CABINET_BOOKINGS, label: 'Записи', Icon: CalendarDays },
  { to: ROUTES.CABINET_SERVICES, label: 'Услуги', Icon: Package },
  { to: ROUTES.CABINET_SCHEDULE, label: 'Расписание', Icon: CalendarClock },
  { to: ROUTES.CABINET_PROFILE, label: 'Профиль', Icon: Settings },
];

export const MasterTabBar = () => {
  const { hapticSelection } = useTelegram();

  return (
    <nav className={styles.tabBar}>
      {TABS.map(({ to, label, Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={hapticSelection}
          className={({ isActive }) => cn(styles.tab, { [styles.active!]: isActive })}
        >
          <Icon size={20} strokeWidth={1.8} />
          <span className={styles.label}>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
};
