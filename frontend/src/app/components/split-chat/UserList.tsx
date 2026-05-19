import { MatchedUser } from '../../../api/chat';

const formatTimestamp = (timestamp: string): string => {
  const date = new Date(timestamp);
  if (isNaN(date.getTime())) return timestamp;

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
  const msgDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

  if (msgDate.getTime() === today.getTime()) {
    return date.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false });
  }
  if (msgDate.getTime() === yesterday.getTime()) {
    return '어제';
  }
  return `${date.getMonth() + 1}/${date.getDate()}`;
};

interface UserListProps {
  users: MatchedUser[];
  selectedUserId: string | null;
  isLoading?: boolean;
  onSelectUser: (userId: string) => void;
}

export function UserList({ users, selectedUserId, isLoading = false, onSelectUser }: UserListProps) {
  return (
    <aside className={`${selectedUserId ? 'hidden md:flex' : 'flex'} flex-col w-full md:w-1/3 bg-surface-container-lowest h-full overflow-hidden`}>
      {/* Header */}
      <div className="h-[84px] px-6 border-b border-zinc-200 flex items-center bg-surface-container-lowest z-10 shrink-0">
        <h1 className="font-headline-md text-headline-md text-primary-600">Marry Talk</h1>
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
                  {user.unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-primary-600 text-white text-xs font-bold rounded-full min-w-[22px] h-[22px] px-1 flex items-center justify-center">
                      {user.unreadCount > 99 ? '99+' : user.unreadCount}
                    </span>
                  )}
                </div>

                <div className="flex-grow min-w-0 flex items-center gap-2">
                  <div className="flex-grow min-w-0">
                    <h3 className="font-label-md text-label-md text-on-surface truncate mb-1">{user.name}</h3>
                    <p className={`font-body-md text-sm truncate ${user.unreadCount > 0 ? 'text-on-surface font-medium' : 'text-on-surface-variant'}`}>
                      {user.lastMessage}
                    </p>
                  </div>
                  <span className="text-xs text-on-surface-variant flex-shrink-0">{formatTimestamp(user.timestamp)}</span>
                </div>
                
              </div>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
