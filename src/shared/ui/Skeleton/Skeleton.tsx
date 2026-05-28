import type { CSSProperties } from 'react';

import { cn } from '../../lib';

import styles from './Skeleton.module.css';

interface SkeletonProps {
  width?: number | string;
  height?: number | string;
  radius?: number | string;
  className?: string;
}

export const Skeleton = ({ width = '100%', height = 16, radius = 8, className }: SkeletonProps) => {
  const style: CSSProperties = {
    width,
    height,
    borderRadius: radius,
  };

  return <span className={cn(styles.skeleton, className)} style={style} />;
};
