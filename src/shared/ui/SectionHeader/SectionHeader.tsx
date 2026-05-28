import type { ReactNode } from 'react';

import { cn } from '../../lib';

import styles from './SectionHeader.module.css';

interface SectionHeaderProps {
  title: string;
  action?: ReactNode;
  className?: string;
}

export const SectionHeader = ({ title, action, className }: SectionHeaderProps) => {
  return (
    <div className={cn(styles.header, className)}>
      <h2 className={styles.title}>{title}</h2>
      {action ? <div className={styles.action}>{action}</div> : null}
    </div>
  );
};
