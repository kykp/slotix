import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';

import { cn } from '../../lib';

import styles from './Input.module.css';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  leftIcon?: ReactNode;
  rightSlot?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ leftIcon, rightSlot, className, ...rest }, ref) => {
    return (
      <label className={cn(styles.wrapper, className)}>
        {leftIcon ? <span className={styles.leftIcon}>{leftIcon}</span> : null}
        <input ref={ref} className={styles.input} {...rest} />
        {rightSlot ? <span className={styles.rightSlot}>{rightSlot}</span> : null}
      </label>
    );
  },
);

Input.displayName = 'Input';
