import React, { ReactNode } from 'react';
import styles from './CustomButton.module.css';
import clsx from './utils/clsx';
import { SpriteIcon } from './SpriteIcon';

export type TButtonVariant = 'contained' | 'outlined' | 'text';

interface ICustomButtonProps {
  text?: string;
  type?: 'button' | 'submit' | 'reset';
  variant?: TButtonVariant;
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  disabled?: boolean;
  outlinedColor?: string;
  fullWidth?: boolean;
  startIcon?: string | ReactNode;
  endIcon?: string | ReactNode;
  isLoading?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

export const CustomButton = ({
  text,
  type = 'button',
  variant = 'contained',
  onClick,
  disabled,
  outlinedColor,
  fullWidth,
  startIcon,
  endIcon,
  isLoading,
  className,
  style,
}: ICustomButtonProps) => {
  const shouldShowStartIcon = !isLoading && startIcon;
  const shouldShowEndIcon = !isLoading && endIcon;

  const renderIcon = (icon: string | ReactNode) => {
    if (typeof icon === 'string') {
      return <SpriteIcon iconId={icon} fontSize="16px" />;
    }
    return icon;
  };

  const buttonStyle: React.CSSProperties = { ...style };
  if (variant === 'outlined' && outlinedColor) {
    buttonStyle.color = outlinedColor;
    buttonStyle.borderColor = outlinedColor;
  }

  return (
    <button
      style={buttonStyle}
      type={type}
      onClick={onClick}
      disabled={disabled || isLoading}
      className={clsx(
        styles.button,
        fullWidth && styles.fullWidth,
        variant === 'outlined' && styles.outlined,
        variant === 'text' && styles.text,
        (disabled || isLoading) && styles.disabled,
        className
      )}
    >
      {isLoading ? (
        <span className={styles.loader}>...</span>
      ) : (
        <>
          {shouldShowStartIcon && (
            <span className={styles.icon}>{renderIcon(startIcon)}</span>
          )}
          {text}
          {shouldShowEndIcon && (
            <span className={styles.icon}>{renderIcon(endIcon)}</span>
          )}
        </>
      )}
    </button>
  );
};

