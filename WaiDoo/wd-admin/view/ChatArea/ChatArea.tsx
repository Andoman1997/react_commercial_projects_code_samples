import { FC, MutableRefObject, useEffect, useLayoutEffect, useRef, useState } from 'react';
import SockJS from 'sockjs-client';
import { CompatClient, Stomp } from '@stomp/stompjs';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useModal } from '../../hooks/useModal';
import Dialog from '@mui/material/Dialog';
import { NewMessageButton } from './NewMessageButton';
import { ChatItem, Item } from './ChatItem';
import { format } from 'date-fns';

interface ChatAreaProps {
  chatId: number | null;
  fetchAllChatMessages: (params: { pageParam: number; chatId: number | null }) => Promise<{
    content: any[];
    numberOfElements: number;
    size: number;
  }>;
}

export const ChatArea: FC<ChatAreaProps> = ({ chatId, fetchAllChatMessages }) => {
  const [allMessagesContent, setAllMessagesContent] = useState<any[]>([]);
  const [selectedImageUrl, setSelectedImageUrl] = useState('');
  const [scrollPosition, setScrollPosition] = useState(0);
  const [shouldAutoScroll, setShouldAutoScroll] = useState(true);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const { isOpen, toggleModal } = useModal();
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const stompClient: MutableRefObject<CompatClient | null> = useRef(null);

  const {
    data: allData,
    fetchNextPage,
    isFetchingNextPage,
    isFetching,
  } = useInfiniteQuery({
    queryKey: [`CHATS_${chatId}`],
    queryFn: ({ pageParam }) => fetchAllChatMessages({ pageParam, chatId }),
    initialPageParam: 0,
    enabled: !!chatId,
    staleTime: 0,
    retry: false,
    getNextPageParam: (lastPage, allPages) => {
      return lastPage.numberOfElements < lastPage.size ? undefined : allPages.length;
    },
  });

  const allChatMessages: any[] =
    allData?.pages.flatMap(page => {
      return page.content;
    }) || [];

  const scrollToBottom = () => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTo({
        top: messagesContainerRef.current.scrollHeight,
        behavior: 'smooth',
      });
      setUnreadMessages(0);
    }
  };

  const handleScroll = () => {
    const { scrollTop, scrollHeight, clientHeight } = messagesContainerRef.current!;
    if (scrollTop === 0) {
      if (isFetchingNextPage && isFetching) {
        return;
      } else {
        fetchNextPage().then(() => {
          setScrollPosition(messagesContainerRef.current!.scrollHeight);
        });
      }
    }
    const isScrolledToBottom = Math.ceil(scrollHeight - scrollTop - 100) <= clientHeight;
    setShouldAutoScroll(isScrolledToBottom);
    if (isScrolledToBottom) {
      setUnreadMessages(0);
    }
  };

  // Preserve scroll position when loading older messages
  useLayoutEffect(() => {
    if (scrollPosition !== 0 && messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight - scrollPosition;
    }
  }, [allData, scrollPosition]);

  // Auto-scroll to bottom when new messages arrive
  useLayoutEffect(() => {
    const chatContainer = messagesContainerRef.current;
    if (shouldAutoScroll && chatContainer) {
      chatContainer.scrollTop = chatContainer.scrollHeight;
    }
  }, [allMessagesContent, messagesContainerRef, shouldAutoScroll]);

  useEffect(() => {
    setAllMessagesContent(allChatMessages.slice().reverse());
  }, [allData]);

  // WebSocket connection for real-time messages
  useLayoutEffect(() => {
    if (!chatId) return;

    const socket = new SockJS('endpoint/ws');
    const client = Stomp.over(socket);
    client.connect({}, () => {
      client.subscribe(`/topic/${chatId}/messages`, (message: any) => {
        if (message.body) {
          const mess = JSON.parse(message.body);
          if (mess.userType === 'ADMIN') {
            scrollToBottom();
          }
          if (mess.userType === 'USER') {
            setUnreadMessages(p => p + 1);
          }
          setAllMessagesContent(p => [...p, mess]);
        }
      });
    });
    const chatContainer = messagesContainerRef.current;
    if (chatContainer) chatContainer.scrollTop = chatContainer.scrollHeight;
    stompClient.current = client;
    return () => {
      if (stompClient.current) {
        stompClient.current.disconnect();
      }
    };
  }, [chatId]);

  const onClickImageHandler = (src: string) => () => {
    setSelectedImageUrl(src);
    toggleModal();
  };

  // Group messages by date for display
  const groupMessagesByDate = allMessagesContent
    .filter(Boolean)
    ?.reduce(
      (accumulator, message, index) => {
        const messageDate = format(new Date(message?.createdAt), 'MMMM d');
        if (index === 0 || messageDate !== accumulator.currentDate) {
          accumulator.currentDate = messageDate;
          accumulator.groupedMessages.push({
            date: messageDate,
            messages: [message],
          });
        } else {
          accumulator.groupedMessages[accumulator.groupedMessages.length - 1].messages.push(message);
        }
        return accumulator;
      },
      { currentDate: null as string | null, groupedMessages: [] as { date: string; messages: Item[] }[] },
    )
    .groupedMessages.map((group: { date: string; messages: Item[] }, groupIndex: number) => (
      <div key={groupIndex}>
        <div style={{ width: '100%', display: 'flex', justifyContent: 'center', padding: '16px 0' }}>
          <div style={{ backgroundColor: '#F1F1F6', padding: '4px 12px', borderRadius: '14px' }}>
            <span style={{ color: '#7F80AA', fontSize: '12px' }}>{group.date}</span>
          </div>
        </div>
        {group.messages.map((message: Item, messageIndex: number) => (
          <ChatItem key={messageIndex} item={message} onClickImageHandler={onClickImageHandler} />
        ))}
      </div>
    ));

  return (
    <div
      ref={messagesContainerRef}
      onScroll={handleScroll}
      style={{
        flex: 1,
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        padding: '16px',
      }}>
      <div style={{ marginTop: 'auto' }}>{groupMessagesByDate}</div>
      <Dialog open={isOpen} onClose={toggleModal} maxWidth='xl' sx={{ width: '100%', height: '100%' }}>
        <img src={selectedImageUrl} alt={'Error'} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
      </Dialog>
      {!shouldAutoScroll && (
        <NewMessageButton
          onClick={scrollToBottom}
          unreadNewMessagesCount={unreadMessages}
          newMessages={!!unreadMessages}
        />
      )}
    </div>
  );
};

