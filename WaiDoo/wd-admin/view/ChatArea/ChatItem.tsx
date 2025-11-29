import { FC, useRef, useState } from 'react';
import useOutsideClick from '../../hooks/useOutsideClick';
import { format } from 'date-fns';

interface FileInformation {
  fileLink: string;
  fileName: string;
  fileSize: number;
  id: number;
  fileType: string;
  messageFileType: 'PHOTO' | 'DOCUMENT';
  type: 'PHOTO' | 'DOCUMENT';
}

export interface Item {
  content: string | null;
  createdAt: string;
  userType: 'USER' | 'ADMIN';
  userId: number;
  messageId: number;
  fileInformation: FileInformation[];
  reply?: Omit<Item, 'reply'>;
}

interface ChatItemProps {
  item: Item;
  onClickImageHandler: (src: string) => () => void;
}

export const ChatItem: FC<ChatItemProps> = ({ item, onClickImageHandler }) => {
  const [showContextMenu, setShowContextMenu] = useState(false);
  const messageItemRef = useRef<HTMLDivElement>(null);
  const contextMenuRef = useRef<HTMLDivElement>(null);
  const contentMessageRef = useRef<HTMLDivElement>(null);
  const { width } = contentMessageRef.current?.getBoundingClientRect() || { width: 0 };

  const handleContextMenu = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    e.preventDefault();
    setShowContextMenu(true);
  };

  const closeContextMenu = () => {
    setShowContextMenu(false);
  };

  const copyMessage = () => {
    if (item?.content) {
      navigator.clipboard.writeText(item?.content).then(() => {
        setShowContextMenu(false);
      });
    }
  };

  useOutsideClick(messageItemRef, closeContextMenu);

  const isAdmin = item?.userType !== 'USER';

  return (
    <div
      style={{
        marginBottom: '4px',
        position: 'relative',
        display: 'flex',
        justifyContent: isAdmin ? 'flex-end' : 'flex-start',
      }}
      onContextMenu={handleContextMenu}
      ref={messageItemRef}>
      {showContextMenu && (
        <div
          ref={contextMenuRef}
          style={{
            position: 'absolute',
            backgroundColor: 'white',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            padding: '8px',
            zIndex: 1000,
            ...(isAdmin ? { right: width + 8 } : { left: width + 8 }),
          }}>
          <button onClick={copyMessage} style={{ padding: '8px 16px', border: 'none', background: 'none', cursor: 'pointer' }}>
            Copy
          </button>
        </div>
      )}

      {item.content && (
        <div
          ref={contentMessageRef}
          style={{
            maxWidth: '70%',
            padding: '12px 16px',
            borderRadius: '16px',
            backgroundColor: isAdmin ? '#7F80AA' : '#F1F1F6',
            color: isAdmin ? 'white' : '#1E2057',
            position: 'relative',
          }}>
          {item?.reply && (
            <div
              style={{
                padding: '8px',
                marginBottom: '8px',
                backgroundColor: isAdmin ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.05)',
                borderRadius: '8px',
                borderLeft: `3px solid ${isAdmin ? 'white' : '#7F80AA'}`,
              }}>
              <div style={{ fontSize: '12px', opacity: 0.8 }}>{item.reply.content}</div>
            </div>
          )}
          <span style={{ paddingRight: '30px' }}>{item.content}</span>
          <div
            style={{
              position: 'absolute',
              fontSize: '10px',
              bottom: '8px',
              right: '12px',
              opacity: 0.6,
            }}>
            {format(new Date(item.createdAt), 'HH:mm')}
          </div>
        </div>
      )}
      <div style={{ maxWidth: '70%' }}>
        {item?.fileInformation?.length !== 0
          ? item?.fileInformation?.map((m: FileInformation, index: number) =>
              m.messageFileType === 'PHOTO' || m.type === 'PHOTO' ? (
                <img
                  ref={contentMessageRef}
                  key={index}
                  onClick={onClickImageHandler(m.fileLink)}
                  src={m.fileLink}
                  alt='Message attachment'
                  style={{
                    maxWidth: '300px',
                    borderRadius: '12px',
                    cursor: 'pointer',
                    marginTop: '4px',
                  }}
                />
              ) : (
                <div
                  key={index}
                  ref={contentMessageRef}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    marginBottom: '4px',
                    padding: '12px',
                    backgroundColor: isAdmin ? '#7F80AA' : '#fff',
                    borderRadius: '12px',
                    border: '1px solid #EAEAEF',
                  }}>
                  <div style={{ fontSize: '14px', fontWeight: 600, color: isAdmin ? 'white' : '#1E2057' }}>
                    {m.fileName}
                  </div>
                  <div style={{ fontSize: '12px', color: isAdmin ? 'rgba(255,255,255,0.8)' : '#7F80AA' }}>
                    {(m.fileSize / 1024).toFixed(2)} KB
                  </div>
                </div>
              ),
            )
          : null}
      </div>
    </div>
  );
};

