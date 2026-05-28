import type { HTMLAttributes, ReactNode } from 'react';

import { cn } from '../../lib';

import styles from './Card.module.css';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  interactive?: boolean;
  glass?: boolean;
}

export const Card = ({
  children,
  interactive = false,
  glass = false,
  className,
  ...rest
}: CardProps) => {
  return (
    <div
      className={cn(
        styles.card,
        { [styles.interactive!]: interactive, [styles.glass!]: glass },
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
};
