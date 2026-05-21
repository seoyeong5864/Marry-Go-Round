import { ChevronRight, MessageCircle } from 'lucide-react';
import { Header } from './Header';

interface ChatRoom {
  id: number;
  name: string;
  avatar: string;
  lastMessage: string;
  timestamp: string;
  unreadCount: number;
}

interface ChatListPageProps {
  onSelectChat: (chatId: number) => void;
  onHomeClick: () => void;
  onChatClick: () => void;
  onProfileClick: () => void;
  onSignupClick: () => void;
  onPasswordResetClick?: () => void;
  isLoggedIn: boolean;
  onLoginToggle: () => void;
  notificationCount?: number;
  onNotificationNavigate?: (target: import('../../api/notification').NotificationNavigateTarget) => void;
}

const chatRooms: ChatRoom[] = [
  {
    id: 1,
    name: '김지윤',
    avatar: '지윤',
    lastMessage: '주말에 시간 괜찮으시면 커피 한잔 어떠세요?',
    timestamp: '2분 전',
    unreadCount: 2,
  },
  {
    id: 2,
    name: '이민준',
    avatar: '민준',
    lastMessage: '오늘 대화 정말 즐거웠어요.',
    timestamp: '1시간 전',
    unreadCount: 0,
  },
  {
    id: 3,
    name: '박서연',
    avatar: '서연',
    lastMessage: '다음에 같이 전시 보러 가요.',
    timestamp: '3시간 전',
    unreadCount: 1,
  },
  {
    id: 4,
    name: '최도윤',
    avatar: '도윤',
    lastMessage: '추천해주신 음악 들어봤어요. 좋네요.',
    timestamp: '어제',
    unreadCount: 0,
  },
];

export function ChatListPage({
  onSelectChat,
  onHomeClick,
  onChatClick,
  onProfileClick,
  onSignupClick,
  onPasswordResetClick,
  isLoggedIn,
  onLoginToggle,
  notificationCount = 0,
  onNotificationNavigate
}: ChatListPageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-cream-50 via-primary-50/30 to-purple-50/30 pt-20">
      <Header
        isLoggedIn={isLoggedIn}
        onLoginToggle={onLoginToggle}
        onChatClick={onChatClick}
        onHomeClick={onHomeClick}
        onProfileClick={onProfileClick}
        onSignupClick={onSignupClick}
        onPasswordResetClick={onPasswordResetClick}
        activeTab="chat"
        onNotificationNavigate={onNotificationNavigate}
      />

      <div className="container mx-auto max-w-4xl px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-gray-800">메시지</h1>
          <MessageCircle className="w-6 h-6 text-gray-400" />
        </div>

        <div className="space-y-2">
          {chatRooms.map((room) => (
            <button
              key={room.id}
              onClick={() => onSelectChat(room.id)}
              className="w-full bg-white/80 hover:bg-white rounded-2xl p-4 transition-all hover:shadow-md border border-primary-100/50 flex items-center gap-4 group"
            >
              <div className="relative flex-shrink-0">
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-primary-300 to-purple-300 flex items-center justify-center text-white">
                  {room.avatar}
                </div>
                {room.unreadCount > 0 && (
                  <div className="absolute -top-1 -right-1 w-6 h-6 bg-primary-500 rounded-full flex items-center justify-center text-white text-xs">
                    {room.unreadCount}
                  </div>
                )}
              </div>

              <div className="flex-1 text-left min-w-0">
                <h3 className="text-gray-800 mb-1">{room.name}</h3>
                <p className="text-gray-600 text-sm truncate">{room.lastMessage}</p>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                <span className="text-gray-500 text-sm">{room.timestamp}</span>
                <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-primary-500 transition-colors" />
              </div>
            </button>
          ))}
        </div>

        {chatRooms.length === 0 && (
          <div className="text-center py-12">
            <MessageCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">아직 대화가 없습니다</p>
            <p className="text-gray-400 text-sm mt-2">소개팅 세션에서 만난 사람과 대화를 시작해보세요.</p>
          </div>
        )}
      </div>
    </div>
  );
}
