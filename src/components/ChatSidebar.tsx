import { useState, type FormEvent } from 'react';
import { useMeetingStore } from '../store/useMeetingStore';
import { Send } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

export function ChatSidebar({ socket }: { socket: any }) {
  const { messages, userName, roomId } = useMeetingStore();
  const [input, setInput] = useState('');

  const sendMessage = (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !socket) return;

    const message = {
      id: uuidv4(),
      sender: userName,
      text: input.trim(),
      timestamp: new Date().toISOString(),
    };

    socket.emit('send-message', { roomId, message: input.trim(), sender: userName });
    setInput('');
  };

  return (
    <div className="w-80 bg-zinc-950 border-l border-zinc-800 flex flex-col h-full">
      <div className="p-4 border-b border-zinc-800">
        <h2 className="text-lg font-semibold text-zinc-100">Meeting Chat</h2>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => {
          const isMe = msg.sender === userName;
          return (
            <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
              <span className="text-xs text-zinc-500 mb-1">{isMe ? 'You' : msg.sender}</span>
              <div className={`px-3 py-2 rounded-lg max-w-[90%] ${isMe ? 'bg-blue-600 text-white' : 'bg-zinc-800 text-zinc-200'}`}>
                {msg.text}
              </div>
            </div>
          );
        })}
      </div>

      <div className="p-4 border-t border-zinc-800">
        <form onSubmit={sendMessage} className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 bg-zinc-900 border border-zinc-800 rounded-md px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:border-blue-500"
          />
          <button 
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-md transition-colors"
          >
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}
