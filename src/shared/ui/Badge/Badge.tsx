import type { HTMLAttributes, ReactNode } from 'react';

import { cn } from '../../lib';

import styles from './Badge.module.css';

type BadgeTone = 'accent' | 'neutral' | 'success' | 'destructive';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  children: ReactNode;
}

export const Badge = ({ tone = 'neutral', className, children, ...rest }: BadgeProps) => {
  return (
    <span className={cn(styles.badge, styles[tone], className)} {...rest}>
      {children}
    </span>
  );
};
