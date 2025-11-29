import React, { useCallback, useEffect, useRef, useState } from 'react';
import { classNames } from './utils/classNames';
import { Portal } from './utils/Portal';
import styles from './Modal.module.css';
import { SpriteIcon } from './SpriteIcon';
import clsx from './utils/clsx';

// modal window component with animations
// supports lazy loading, close on Escape, click on overlay

export interface ModalProps {
  title?: string;
  className?: string;
  children?: React.ReactNode;
  isOpen?: boolean;
  onClose?: () => void;
  lazy?: boolean;
  titleCenter?: boolean;
  hasStepBack?: boolean;
  innerClass?: string;
  titleClass?: string;
  onStepBack?: () => void;
}

export const Modal = ({
  title,
  className,
  children,
  isOpen = false,
  onClose,
  lazy,
  titleCenter = false,
  hasStepBack = false,
  onStepBack,
  innerClass,
  titleClass,
}: ModalProps) => {
  const [isClosing, setIsClosing] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    if (isOpen) {
      setIsMounted(true);
    }
  }, [isOpen]);

  const mods = {
    [styles.opened]: isOpen,
    [styles.isClosing]: isClosing,
  };

  const closeHandler = useCallback(() => {
    if (onClose) {
      setIsClosing(true);
      onClose();
      setIsClosing(false);
    }
  }, [onClose]);

  const onKeyDownHandler = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeHandler();
      }
    },
    [closeHandler]
  );

  const onContentClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  useEffect(() => {
    window.addEventListener('keydown', onKeyDownHandler);

    return () => {
      clearTimeout(timerRef.current);
      window.removeEventListener('keydown', onKeyDownHandler);
    };
  }, [isOpen, onKeyDownHandler]);

  if (lazy && !isMounted) {
    return null;
  }

  return (
    <Portal>
      <div
        aria-modal="true"
        role="dialog"
        className={classNames(styles.modal, mods, [className])}
      >
        <div className={styles.overlay} onClick={closeHandler}>
          <div className={clsx(styles.content, innerClass)} onClick={onContentClick}>
            {hasStepBack && (
              <button
                className={styles.stepBack}
                aria-label="Back"
                onClick={onStepBack}
                type="button"
              >
                <SpriteIcon iconId="arrow-left" fontSize="16px" />
              </button>
            )}
            {title && (
              <h3 className={clsx(styles.title, titleClass)}>{title}</h3>
            )}
            <button 
              className={styles.closeButton}
              type="button"
              aria-label="Close"
              onClick={onClose}
            >
              <SpriteIcon iconId="popup-close" fontSize="16px" />
            </button>
            {children}
          </div>
        </div>
      </div>
    </Portal>
  );
};

