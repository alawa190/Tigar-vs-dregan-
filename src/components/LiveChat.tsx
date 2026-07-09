import React, { useEffect, useRef } from 'react';
import { ChatMessage } from '../types';
import { Send, MessageSquare } from 'lucide-react';

interface LiveChatProps {
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
}

export default function LiveChat({ messages, onSendMessage }: LiveChatProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputRef.current && inputRef.current.value.trim()) {
      onSendMessage(inputRef.current.value);
      inputRef.current.value = '';
    }
  };

  return (
    <div className="bg-slate-950/80 border border-slate-900 rounded-xl p-2 sm:p-2.5 flex flex-col h-[115px] sm:h-[135px] lg:h-[155px] w-full select-none shadow-lg">
      <div className="flex items-center gap-1.5 border-b border-slate-900 pb-1.5 mb-1.5">
        <MessageSquare className="w-3.5 h-3.5 text-yellow-500 animate-pulse" />
        <span className="text-[10px] sm:text-xs font-bold text-slate-300 font-display">Live Casino Chat</span>
        <span className="text-[8px] bg-red-600/20 text-red-500 border border-red-500/30 px-1 py-0.5 rounded ml-auto font-mono uppercase tracking-widest font-black animate-pulse">
          LIVE
        </span>
      </div>

      {/* Messages list */}
      <div 
        ref={containerRef}
        className="flex-1 overflow-y-auto space-y-1.5 pr-1 mb-1.5 scroll-smooth text-[11px] sm:text-xs"
      >
        {messages.map((msg) => {
          const isDealer = msg.sender === 'Dealer' || msg.sender === 'System';
          return (
            <div key={msg.id} className="text-xs leading-relaxed flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className={`font-semibold ${
                  isDealer 
                    ? 'text-yellow-400 font-bold' 
                    : 'text-blue-400'
                }`}>
                  {msg.sender}
                </span>
                <span className="text-[9px] text-slate-600 font-mono">
                  {msg.time}
                </span>
              </div>
              <p className={`mt-0.5 break-words ${isDealer ? 'text-yellow-100/90 italic' : 'text-slate-300'}`}>
                {msg.text}
              </p>
            </div>
          );
        })}
      </div>

      {/* Input bar */}
      <form onSubmit={handleSubmit} className="flex gap-1.5">
        <input
          ref={inputRef}
          type="text"
          placeholder="Send message..."
          className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-2 py-1 text-[11px] sm:text-xs text-white focus:outline-none focus:border-yellow-500/50"
        />
        <button
          type="submit"
          className="bg-yellow-500 hover:bg-yellow-600 text-slate-950 rounded-lg p-1 sm:p-1.5 flex items-center justify-center transition-colors shadow-md"
        >
          <Send className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
        </button>
      </form>
    </div>
  );
}
