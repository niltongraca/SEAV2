
import React, { useRef, useEffect } from 'react';
import { Message } from '../types';

interface ChatWindowProps {
  messages: Message[];
  isLoading: boolean;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ messages, isLoading }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  return (
    <div className="flex-1 overflow-y-auto space-y-6 px-2 py-4">
      {messages.length === 0 && (
        <div className="h-full flex flex-col items-center justify-center text-center text-gray-400 p-8">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
            <i className="fas fa-comments text-3xl"></i>
          </div>
          <h3 className="text-lg font-medium text-gray-600">Comece a conversa</h3>
          <p className="max-w-xs">Envie sua dúvida, exercício ou pedido para começarmos o auxílio.</p>
        </div>
      )}

      {messages.map((msg, idx) => (
        <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
          <div className={`max-w-[85%] rounded-2xl p-4 shadow-sm ${
            msg.role === 'user' 
              ? 'bg-indigo-600 text-white rounded-br-none' 
              : 'bg-white border border-gray-200 text-gray-800 rounded-bl-none'
          }`}>
            {msg.image && (
              <img src={msg.image} alt="Upload" className="rounded-lg mb-3 max-w-full h-auto border border-gray-100" />
            )}
            
            <div className="whitespace-pre-wrap leading-relaxed text-sm md:text-base">
              {msg.content}
            </div>

            {msg.thinking && (
              <details className="mt-4 p-3 bg-gray-50 rounded-lg text-xs text-gray-500 border-l-2 border-indigo-300">
                <summary className="cursor-pointer font-semibold mb-1 hover:text-indigo-600 transition-colors uppercase tracking-wider">
                  Processo de Raciocínio (Thinking Mode)
                </summary>
                <div className="italic leading-loose opacity-80">{msg.thinking}</div>
              </details>
            )}

            {msg.sources && msg.sources.length > 0 && (
              <div className="mt-4 pt-3 border-t border-gray-100">
                <span className="text-xs font-bold text-gray-400 block mb-2 uppercase">Fontes Consultadas:</span>
                <div className="flex flex-wrap gap-2">
                  {msg.sources.map((s, si) => (
                    <a 
                      key={si} 
                      href={s.uri} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-[10px] px-2 py-1 bg-indigo-50 text-indigo-600 rounded-full hover:bg-indigo-100 transition-colors inline-flex items-center gap-1"
                    >
                      <i className="fas fa-link"></i>
                      {s.title.length > 20 ? s.title.substring(0, 20) + '...' : s.title}
                    </a>
                  ))}
                </div>
              </div>
            )}
            
            <div className={`text-[10px] mt-2 opacity-50 ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
              {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
        </div>
      ))}

      {isLoading && (
        <div className="flex justify-start">
          <div className="bg-white border border-gray-200 rounded-2xl p-4 flex gap-2">
            <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:-.3s]"></div>
            <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:-.5s]"></div>
          </div>
        </div>
      )}
      <div ref={bottomRef} />
    </div>
  );
};

export default ChatWindow;
