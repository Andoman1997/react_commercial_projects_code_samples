import { Dispatch, FC, ReactNode, useEffect, useRef, useState } from 'react';
import { SliderItem } from './SliderItem';

export type SliderButtons = {
  id: number;
  title: string;
  badge?: ReactNode;
  badgeActiveColor?: string;
  icon?: ReactNode;
  activeIcon?: ReactNode;
  iconPosition?: 'LEFT' | 'RIGHT';
  onClick?: (index: number) => void;
  addButtonText?: string;
};

interface SliderComponentProps {
  buttons: SliderButtons[];
  activeTab: number;
  setActiveTab: Dispatch<number>;
  layoutOptions: {
    activeBackgroundColor: string;
    backgroundColor: string;
    tabTextColor: string;
    tabTextActiveColor: string;
    sliderHeight?: number;
  };
}

/**
 * Animated tab slider component with smooth scrolling and active indicator.
 * Handles horizontal scrolling, wheel events, and dynamic tab width calculation.
 */
export const Slider: FC<SliderComponentProps> = ({ buttons, setActiveTab, activeTab, layoutOptions }) => {
  const { sliderHeight, tabTextActiveColor, activeBackgroundColor, backgroundColor, tabTextColor } = layoutOptions;
  const buttonRefs = useRef<(HTMLDivElement | null)[]>([]);
  const buttonWrapperRef = useRef<HTMLDivElement | null>(null);
  const [activeTabInfo, setActiveTabInfo] = useState({ width: 0, left: 0 });

  // Calculate active tab position and width for animated background
  useEffect(() => {
    if (buttonRefs.current[activeTab]) {
      const width = buttonRefs.current[activeTab]!.offsetWidth;
      const left = buttonRefs.current[activeTab]!.offsetLeft;
      setActiveTabInfo({ width, left });
    }
  }, [activeTab]);

  const handleButtonClick = (index: number) => {
    setActiveTab(index);
    scrollContent(index);
  };

  /**
   * Scrolls container to center the clicked button.
   * Calculates optimal scroll position to keep button visible.
   */
  const scrollContent = (index: number) => {
    if (buttonRefs.current[index]) {
      const buttonWidth = buttonRefs.current[index]?.offsetWidth;
      const containerWidth = buttonRefs.current[index]?.parentElement?.offsetWidth;
      const buttonOffsetLeft = buttonRefs.current[index]?.offsetLeft;

      if (buttonWidth && containerWidth && buttonOffsetLeft !== undefined) {
        const scrollOffset = buttonOffsetLeft - (containerWidth - buttonWidth) / 2;
        buttonRefs.current[index]?.parentElement?.scrollTo({
          left: scrollOffset,
          behavior: 'smooth',
        });
      }
    }
  };

  // Horizontal scrolling with mouse wheel
  const onWheelHandler = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const container = buttonWrapperRef.current;
    if (!container) return;

    container.scrollBy({
      left: e.deltaY > 0 ? 150 : -150,
      behavior: 'smooth',
    });
  };

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        height: sliderHeight || '48px',
        width: '100%',
      }}>
      <div
        ref={buttonWrapperRef}
        style={{
          display: 'flex',
          alignItems: 'center',
          backgroundColor,
          borderRadius: '12px',
          padding: '4px',
          position: 'relative',
          overflowX: 'auto',
          overflowY: 'hidden',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
        }}
        onWheel={onWheelHandler}>
        {buttons.map(
          ({ id, title, badge, icon, activeIcon, iconPosition, badgeActiveColor, onClick, addButtonText }, index) => (
            <SliderItem
              key={id}
              title={title}
              iconPosition={iconPosition}
              value={id}
              activeIcon={activeIcon}
              icon={icon}
              badge={badge}
              badgeActiveColor={badgeActiveColor}
              isActive={activeTab === index}
              addButtonText={addButtonText}
              onClick={() => {
                onClick && onClick(index);
                handleButtonClick(index);
              }}
              buttonRef={(ref: HTMLDivElement | null) => (buttonRefs.current[index] = ref)}
              tabTextColor={tabTextColor}
              tabTextActiveColor={tabTextActiveColor}
            />
          ),
        )}

        {/* Animated background indicator */}
        <div
          style={{
            position: 'absolute',
            width: `${activeTabInfo.width}px`,
            left: `${activeTabInfo.left}px`,
            height: 'calc(100% - 8px)',
            backgroundColor: activeBackgroundColor,
            borderRadius: '8px',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            pointerEvents: 'none',
            top: '4px',
          }}
        />
      </div>
    </div>
  );
};

