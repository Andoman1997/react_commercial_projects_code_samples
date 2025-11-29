'use client';

import { CompatClient, IMessage, Stomp } from '@stomp/stompjs';
import { useEffect, useState } from 'react';
import SockJS from 'sockjs-client';

interface Notification {
  objectId: number;
  message: string;
  type: string;
  [key: string]: any;
}

interface NotificationSocketProps {
  userId: number | null;
  selectedChatId: number | null;
  onNotificationReceived: (notification: Notification) => void;
}

/**
 * WebSocket component for real-time notifications.
 * Manages STOMP connection, subscription, and notification filtering.
 */
const NotificationSocket: React.FC<NotificationSocketProps> = ({
  userId,
  selectedChatId,
  onNotificationReceived,
}) => {
  const [lastMessage, setLastMessage] = useState<Notification | null>(null);
  let stompClient: CompatClient;

  useEffect(() => {
    if (!userId) return;

    const socket = new SockJS('endpoint/ws');
    stompClient = Stomp.over(socket);
    
    stompClient.connect({}, () => {
      stompClient.subscribe(`/topic/${userId}/notifications`, (notification: IMessage) => {
        const parsedNotification = JSON.parse(notification.body);
        setLastMessage(parsedNotification);
      });
    });

    return () => {
      if (stompClient) {
        stompClient.disconnect();
      }
    };
  }, [userId]);

  useEffect(() => {
    // Only show notification if it's not for the currently selected chat
    if (selectedChatId !== lastMessage?.objectId) {
      if (lastMessage) {
        onNotificationReceived(lastMessage);
      }
    }
    setLastMessage(null);
  }, [lastMessage, selectedChatId, onNotificationReceived]);

  return null;
};

export default NotificationSocket;

