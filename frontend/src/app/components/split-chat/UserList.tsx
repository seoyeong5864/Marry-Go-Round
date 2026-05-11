import { Search } from 'lucide-react';
import { MatchedUser } from '../../../api/chat';

interface UserListProps {
  users: MatchedUser[];
  selectedUserId: number | null;
  isLoading?: boolean;
  onSelectUser: (userId: number) => void;
}

export function UserList({ users, selectedUserId, isLoading = false, onSelectUser }: UserListProps) {
  return (
    <aside className="w-full md:w-1/3 border-r border-zinc-200 flex flex-col bg-surface-container-lowest h-full overflow-hidden">
      {/* Header */}
      <div className="h-[84px] px-6 border-b border-zinc-200 flex items-center bg-surface-container-lowest z-10 shrink-0">
        <h1 className="font-headline-md text-headline-md text-on-surface">Conversations</h1>
      </div>

      {/* Search */}
      <div className="p-4 border-b border-zinc-200 bg-surface-container-lowest shrink-0">
        <div className="relative">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant/50 text-xl">search</span>
          <input
            type="text"
            placeholder="Search messages..."
            className="w-full pl-10 pr-4 py-2 bg-surface border border-zinc-200 rounded-full font-body-md text-body-md focus:outline-none focus:border-primary-600 focus:ring-1 focus:ring-primary-600 transition-all text-on-surface"
          />
        </div>
      </div>

      {/* User List */}
      <div className="flex-grow overflow-y-auto">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-8">
            <span className="material-symbols-outlined text-4xl text-zinc-300 mb-2 animate-pulse">forum</span>
            <p className="font-label-md text-on-surface mb-1">대화 목록을 불러오는 중입니다</p>
          </div>
        ) : users.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-8">
            <span className="material-symbols-outlined text-4xl text-zinc-300 mb-2">chat_bubble</span>
            <p className="font-label-md text-on-surface mb-1">아직 매칭된 대화가 없습니다</p>
            <p className="font-body-md text-on-surface-variant text-sm">
              투표에서 서로 선택하면 채팅이 활성화됩니다
            </p>
          </div>
        ) : (
          <div>
            {users.map((user) => (
              <div
                key={user.id}
                onClick={() => onSelectUser(user.id)}
                className={`flex items-center p-4 gap-4 cursor-pointer transition-colors ${
                  selectedUserId === user.id
                    ? 'bg-primary-50 border-l-4 border-primary-600 hover:bg-primary-100'
                    : 'hover:bg-zinc-50 border-l-4 border-transparent'
                }`}
              >
                <div className="relative flex-shrink-0">
                  <img
                    src={user.image}
                    alt={`${user.name} 프로필`}
                    className="w-14 h-14 rounded-full object-cover object-top border-2 border-white shadow-sm"
                  />
                  {user.unreadCount > 0 ? (
                    <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-2 border-white rounded-full"></div>
                  ) : (
                    <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-zinc-300 border-2 border-white rounded-full"></div>
                  )}
                </div>

                <div className="flex-grow min-w-0">
                  <div className="flex justify-between items-baseline mb-1">
                    <h3 className="font-label-md text-label-md text-on-surface truncate">{user.name}</h3>
                    <span className="text-xs text-on-surface-variant flex-shrink-0">{user.timestamp}</span>
                  </div>
                  <p className={`font-body-md text-sm truncate ${user.unreadCount > 0 ? 'text-on-surface font-medium' : 'text-on-surface-variant'}`}>
                    {user.lastMessage}
                  </p>
                </div>
                
                {user.unreadCount > 0 && selectedUserId !== user.id && (
                  <div className="w-2.5 h-2.5 bg-primary-600 rounded-full flex-shrink-0"></div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
