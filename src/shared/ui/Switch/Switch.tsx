import type { InputHTMLAttributes } from 'react';

import { cn } from '../../lib';

import styles from './Switch.module.css';

interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  className?: string;
}

export const Switch = ({ className, checked, onChange, ...rest }: SwitchProps) => {
  return (
    <label className={cn(styles.wrapper, className)}>
      <input
        type="checkbox"
        className={styles.input}
        checked={checked}
        onChange={onChange}
        {...rest}
      />
      <span className={styles.track} aria-hidden>
        <span className={styles.thumb} />
      </span>
    </label>
  );
};
