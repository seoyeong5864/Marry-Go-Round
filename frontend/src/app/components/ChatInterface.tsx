import { useState } from 'react';
import { ArrowLeft, Send, MoreVertical, Circle } from 'lucide-react';

interface Message {
  id: number;
  text: string;
  sender: 'me' | 'other';
  timestamp: string;
}

interface ChatInterfaceProps {
  onBack: () => void;
}

export function ChatInterface({ onBack }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      text: '안녕하세요! 만나서 반가워요 😊',
      sender: 'other',
      timestamp: '오후 2:30',
    },
    {
      id: 2,
      text: '안녕하세요! 반갑습니다',
      sender: 'me',
      timestamp: '오후 2:31',
    },
    {
      id: 3,
      text: '소개팅 세션 정말 재미있었어요. 다음에 또 대화 나누고 싶어서 메시지 보냈어요',
      sender: 'other',
      timestamp: '오후 2:32',
    },
    {
      id: 4,
      text: '저도요! 대화 나누면서 정말 즐거웠어요',
      sender: 'me',
      timestamp: '오후 2:33',
    },
    {
      id: 5,
      text: '주말에 시간 되시면 커피 한잔 어떠세요?',
      sender: 'other',
      timestamp: '오후 2:35',
    },
  ]);

  const [inputValue, setInputValue] = useState('');

  const handleSend = () => {
    if (inputValue.trim()) {
      const newMessage: Message = {
        id: messages.length + 1,
        text: inputValue,
        sender: 'me',
        timestamp: '방금',
      };
      setMessages([...messages, newMessage]);
      setInputValue('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-cream-50 via-primary-50/30 to-purple-50/30">
      {/* Top Bar */}
      <div className="bg-white border-b border-primary-100 px-4 py-3 shadow-sm">
        <div className="container mx-auto max-w-4xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="p-2 hover:bg-primary-50 rounded-full transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>

            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-11 h-11 rounded-full bg-gradient-to-br from-primary-300 to-purple-300 flex items-center justify-center text-white">
                  지은
                </div>
                <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
              </div>

              <div>
                <h3 className="text-gray-800">김지은</h3>
                <div className="flex items-center gap-1 text-gray-500 text-sm">
                  <Circle className="w-2 h-2 fill-green-500 text-green-500" />
                  <span>온라인</span>
                </div>
              </div>
            </div>
          </div>

          <button className="p-2 hover:bg-primary-50 rounded-full transition-colors">
            <MoreVertical className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        <div className="container mx-auto max-w-4xl space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.sender === 'me' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[70%] md:max-w-[60%] ${
                  message.sender === 'me'
                    ? 'bg-gradient-to-br from-purple-400/90 to-primary-400/90 text-white'
                    : 'bg-white/80 text-gray-800 border border-primary-100'
                } rounded-3xl px-5 py-3 shadow-sm`}
              >
                <p className="leading-relaxed">{message.text}</p>
                <p
                  className={`text-xs mt-1 ${
                    message.sender === 'me' ? 'text-purple-100' : 'text-gray-500'
                  }`}
                >
                  {message.timestamp}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Input Area */}
      <div className="bg-white/90 backdrop-blur-sm border-t border-primary-100 px-4 py-4 shadow-lg">
        <div className="container mx-auto max-w-4xl">
          <div className="flex items-end gap-3">
            <div className="flex-1 bg-gray-50/80 rounded-3xl border border-primary-100 focus-within:border-purple-300 transition-colors">
              <textarea
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="메시지를 입력하세요..."
                className="w-full bg-transparent px-5 py-3 resize-none outline-none text-gray-800 placeholder-gray-400"
                rows={1}
                style={{
                  minHeight: '44px',
                  maxHeight: '120px',
                }}
              />
            </div>

            <button
              onClick={handleSend}
              disabled={!inputValue.trim()}
              className={`p-3 rounded-full transition-all transform hover:scale-105 ${
                inputValue.trim()
                  ? 'bg-gradient-to-r from-purple-500 to-primary-500 text-white shadow-md hover:shadow-lg'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }`}
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
