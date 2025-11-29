import { FC, ReactNode } from 'react';

interface SliderItemProps {
  title: string;
  value: number;
  badge?: ReactNode;
  onClick: () => void;
  isActive: boolean;
  buttonRef: (ref: HTMLDivElement | null) => HTMLDivElement | null;
  tabTextColor?: string;
  tabTextActiveColor?: string;
  icon?: ReactNode;
  activeIcon?: ReactNode;
  iconPosition?: 'RIGHT' | 'LEFT';
  badgeActiveColor?: string;
  addButtonText?: string;
}

export const SliderItem: FC<SliderItemProps> = ({
  title,
  badge,
  isActive,
  onClick,
  buttonRef,
  tabTextColor,
  tabTextActiveColor,
  activeIcon,
  icon,
  addButtonText,
  iconPosition = 'LEFT',
  badgeActiveColor,
}) => {
  return (
    <>
      <div
        ref={buttonRef}
        onClick={onClick}
        style={{
          padding: '8px 16px',
          cursor: 'pointer',
          position: 'relative',
          zIndex: 1,
          whiteSpace: 'nowrap',
        }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {iconPosition === 'LEFT' && (
            <div style={{ marginRight: '5px' }}>{isActive && activeIcon ? activeIcon : icon}</div>
          )}
          <span
            style={{
              textTransform: 'capitalize',
              fontSize: '12px',
              fontWeight: 600,
              color: isActive ? tabTextActiveColor : tabTextColor,
            }}>
            {title.toLowerCase()}
          </span>
          {iconPosition === 'RIGHT' && <div style={{ paddingLeft: '5px' }}>{icon}</div>}
          {badge && (
            <span
              style={{
                backgroundColor: isActive ? badgeActiveColor : 'rgba(0,0,0,0.1)',
                borderRadius: '12px',
                padding: '2px 8px',
                fontSize: '10px',
                fontWeight: 600,
              }}>
              {badge}
            </span>
          )}
        </div>
      </div>

      {addButtonText && (
        <button
          style={{
            border: '1px solid #EAEAEF',
            borderRadius: '8px',
            padding: '6px 16px',
            fontSize: '14px',
            fontWeight: 500,
            lineHeight: '24px',
            height: '28px',
            backgroundColor: 'transparent',
            cursor: 'pointer',
          }}>
          {addButtonText}
        </button>
      )}
    </>
  );
};

