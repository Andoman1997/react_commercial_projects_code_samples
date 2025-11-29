'use client';

import React from 'react';
import styles from './Tabs.module.css';
import { useTabs } from '../08-tabs-hook';
import { CustomButton } from './CustomButton';
import { TButtonVariant } from './CustomButton';
import clsx from './utils/clsx';

// tab component with URL synchronization
// uses useTabs hook for state management

interface TabsProps {
  buttonTypes: { type: string }[];
  contentTypes: React.ReactNode[];
  buttonsStyle?: React.CSSProperties;
  mainStyle?: React.CSSProperties;
  className?: string;
  isLeftSided?: boolean;
}

export const Tabs = ({
  buttonTypes,
  contentTypes,
  buttonsStyle,
  mainStyle,
  className,
  isLeftSided,
}: TabsProps) => {
  const { currentType, buttons, navigateWithType, isPending } =
    useTabs(buttonTypes);

  const renderCurrentContent = () => {
    const index = buttonTypes.findIndex(
      (button) => button.type === currentType
    );
    return contentTypes[index];
  };

  return (
    <div className={clsx(styles.main, className)} style={mainStyle}>
      <div
        className={clsx(styles.buttons, { [styles.leftSided]: isLeftSided })}
      >
        {buttons.map(({ type, variant }) => (
          <CustomButton
            key={type}
            text={type}
            variant={variant as TButtonVariant}
            onClick={() => navigateWithType(type)}
            style={{
              color: variant === 'text' ? 'black' : undefined,
              ...buttonsStyle,
            }}
            className={clsx({ [styles.active]: type === currentType })}
            disabled={isPending}
          />
        ))}
      </div>
      <div 
        key={currentType}
        className={styles.contentContainer}
      >
        {renderCurrentContent()}
      </div>
    </div>
  );
};

