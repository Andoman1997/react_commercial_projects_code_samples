import React, { CSSProperties, ReactNode } from 'react';
import styles from './CustomCard.module.css';
import clsx from './utils/clsx';

// custom card with hover effects support
// simplified version without MUI

export const CustomCard: React.FC<{
  children: ReactNode;
  style?: CSSProperties;
  hasHover?: boolean;
  className?: string;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  onClick?: () => void;
}> = ({
  children,
  style,
  hasHover,
  onMouseLeave,
  onMouseEnter,
  onClick,
  className,
}) => {
  return (
    <div
      className={clsx(styles.card, hasHover && styles.hasHover, className)}
      style={style}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onClick={onClick}
    >
      {children}
    </div>
  );
};

