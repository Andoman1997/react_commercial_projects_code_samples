/**
 * ChatArea - Real-time Chat Interface
 * 
 * This demonstrates a real-time chat interface with:
 * - Infinite scroll pagination
 * - WebSocket integration for live messages
 * - Scroll position preservation
 * - Message grouping by date
 */

import { useState } from 'react';
import { ChatArea } from './ChatArea';

// Mock API function
const fetchAllChatMessages = async ({ pageParam, chatId }: { pageParam: number; chatId: number | null }) => {
  const response = await fetch(`endpoint/chats/${chatId}/messages?page=${pageParam}&size=20`);
  return response.json();
};

function ChatPage() {
  const [selectedChatId, setSelectedChatId] = useState<number | null>(1);

  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      <div style={{ width: '300px', borderRight: '1px solid #EAEAEF' }}>
        {/* Chat list sidebar */}
      </div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <ChatArea chatId={selectedChatId} fetchAllChatMessages={fetchAllChatMessages} />
      </div>
    </div>
  );
}

export default ChatPage;

