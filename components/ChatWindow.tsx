
import { type FC, useState, useEffect, useRef, type FormEvent } from 'react';
import { useGame } from '../hooks/useGame';
import DraggableWindow from './DraggableWindow';
import { ChatMessage } from '../types';

const ChatWindow: FC = () => {
  const { state, dispatch } = useGame();
  const player = state.players.find(p => p.id === state.activePlayerId);
  const [message, setMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "auto" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [state.chatMessages]);

  if (!player) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (message.trim() === '') return;

    const newMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: player.name,
      recipient: 'ALL',
      message,
      timestamp: Date.now(),
    };

    dispatch({ type: 'SEND_MESSAGE', payload: newMessage });
    setMessage('');
  };
  
  const visibleMessages = state.chatMessages.filter(msg => 
    msg.recipient === 'ALL' || 
    msg.recipient === player.id ||
    msg.sender === player.name
  );

  return (
    <DraggableWindow 
      title="Chat" 
      windowId="chat-window" 
      initialSize={{ width: 450, height: 350 }}
    >
      <div className="text-[#00171f] h-full flex flex-col flex-grow">
        <div className="flex-grow p-2 overflow-y-auto bg-[#d1c2a4] text-lg space-y-1 min-h-0">
          {visibleMessages.map(msg => {
            const isWhisper = msg.recipient !== 'ALL';
            const isMyMessage = msg.sender === player.name;
            let senderDisplay = msg.sender;
            if (isWhisper && msg.sender === 'DM') {
                senderDisplay = 'DM (whisper)';
            } else if (isWhisper && isMyMessage) {
                const recipientPlayer = state.players.find(p => p.id === msg.recipient);
                senderDisplay = `You (to ${recipientPlayer?.name || '??'})`
            }

            return (
              <div key={msg.id} className={`break-words ${isWhisper ? 'text-pink-800 italic' : ''}`}>
                <span className={`font-bold ${msg.sender === 'DM' ? 'text-red-700' : (isMyMessage ? 'text-blue-800' : 'text-green-800')}`}>{senderDisplay}:</span> {msg.message}
              </div>
            )
          })}
          <div ref={messagesEndRef} />
        </div>
        <form onSubmit={handleSubmit} className="flex-shrink-0">
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type a message..."
            className="w-full p-2 border-t-4 border-[#00171f] bg-[#e4d5b7] text-[#00171f] text-xl focus:outline-none focus:bg-white"
          />
        </form>
      </div>
    </DraggableWindow>
  );
};

export default ChatWindow;
