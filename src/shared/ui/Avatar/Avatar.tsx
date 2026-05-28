import type { CSSProperties } from 'react';

import { cn, getInitials } from '../../lib';

import styles from './Avatar.module.css';

interface AvatarProps {
  name: string;
  src?: string;
  size?: number;
  className?: string;
}

const GRADIENTS = [
  'linear-gradient(135deg, #5288c1 0%, #6ab2f2 100%)',
  'linear-gradient(135deg, #b16cea 0%, #ff5e69 100%)',
  'linear-gradient(135deg, #4cb8c4 0%, #3cd3ad 100%)',
  'linear-gradient(135deg, #f6d365 0%, #fda085 100%)',
  'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)',
  'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
];

const hashName = (value: string): number => {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
};

export const Avatar = ({ name, src, size = 48, className }: AvatarProps) => {
  const gradient = GRADIENTS[hashName(name) % GRADIENTS.length];
  const style: CSSProperties = {
    width: size,
    height: size,
    background: src ? undefined : gradient,
    fontSize: size * 0.4,
  };

  return (
    <span className={cn(styles.avatar, className)} style={style} aria-label={name}>
      {src ? <img src={src} alt={name} className={styles.image} /> : getInitials(name)}
    </span>
  );
};
