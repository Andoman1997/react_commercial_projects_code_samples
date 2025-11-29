/**
 * NotificationSocket - Real-Time Notifications
 * 
 * Demonstrates real-time notification handling with WebSocket
 */

import React, { useState } from 'react';
import NotificationSocket from './NotificationSocket';

function App() {
  const [userId] = useState(123);
  const [selectedChatId, setSelectedChatId] = useState<number | null>(null);
  const [notifications, setNotifications] = useState<any[]>([]);

  const handleNotification = (notification: any) => {
    setNotifications(prev => [...prev, notification]);
    // Show toast notification, update badge, etc.
    console.log('New notification:', notification);
  };

  return (
    <div>
      <NotificationSocket
        userId={userId}
        selectedChatId={selectedChatId}
        onNotificationReceived={handleNotification}
      />
      {/* Rest of app */}
    </div>
  );
}

export default App;

