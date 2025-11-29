import { FC } from 'react';

interface NewMessageButtonProps {
  onClick: () => void;
  newMessages: boolean;
  unreadNewMessagesCount: number;
}

export const NewMessageButton: FC<NewMessageButtonProps> = ({ onClick, newMessages, unreadNewMessagesCount }) => {
  return (
    <div style={{ position: 'absolute', bottom: '20px', right: '20px', zIndex: 1000 }}>
      <button
        onClick={onClick}
        style={{
          width: '48px',
          height: '48px',
          borderRadius: '50%',
          backgroundColor: '#50528C',
          border: 'none',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
        }}>
        {newMessages && (
          <span
            style={{
              position: 'absolute',
              top: '-8px',
              right: '-8px',
              backgroundColor: '#DB1E36',
              color: 'white',
              borderRadius: '50%',
              width: '24px',
              height: '24px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '12px',
              fontWeight: 600,
            }}>
            {unreadNewMessagesCount}
          </span>
        )}
        <svg
          width='24'
          height='24'
          viewBox='0 0 24 24'
          fill='none'
          style={{ transform: newMessages ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.3s' }}>
          <path d='M7 14L12 9L17 14' stroke='white' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' />
        </svg>
      </button>
    </div>
  );
};

