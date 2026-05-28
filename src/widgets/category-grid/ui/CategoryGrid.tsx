import { MoreHorizontal, Scissors, Sparkles, Wind } from 'lucide-react';
import type { ComponentType } from 'react';

import type { MasterCategory } from '@entities/master';
import { useTelegram } from '@shared/hooks';
import { cn } from '@shared/lib';

import styles from './CategoryGrid.module.css';

type CategoryAction = { type: 'category'; id: MasterCategory } | { type: 'more' };

interface CategoryItem {
  action: CategoryAction;
  label: string;
  Icon: ComponentType<{ size?: number; strokeWidth?: number }>;
}

const CATEGORIES: CategoryItem[] = [
  { action: { type: 'category', id: 'nails' }, label: 'Ногти', Icon: Sparkles },
  { action: { type: 'category', id: 'hair' }, label: 'Волосы', Icon: Scissors },
  { action: { type: 'category', id: 'massage' }, label: 'Массаж', Icon: Wind },
  { action: { type: 'more' }, label: 'Ещё', Icon: MoreHorizontal },
];

interface CategoryGridProps {
  activeId?: MasterCategory;
  onSelect?: (category: MasterCategory) => void;
  onMore?: () => void;
}

export const CategoryGrid = ({ activeId, onSelect, onMore }: CategoryGridProps) => {
  const { hapticSelection } = useTelegram();

  const handleClick = (action: CategoryAction) => {
    hapticSelection();
    if (action.type === 'more') {
      onMore?.();
    } else {
      onSelect?.(action.id);
    }
  };

  return (
    <ul className={styles.grid}>
      {CATEGORIES.map(({ action, label, Icon }) => {
        const isActive = action.type === 'category' && action.id === activeId;
        const key = action.type === 'more' ? 'more' : action.id;
        return (
          <li key={key} className={styles.item}>
            <button
              type="button"
              onClick={() => handleClick(action)}
              className={cn(styles.tile, { [styles.active!]: isActive })}
            >
              <span className={styles.iconBox}>
                <Icon size={22} strokeWidth={1.8} />
              </span>
              <span className={styles.label}>{label}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
};
