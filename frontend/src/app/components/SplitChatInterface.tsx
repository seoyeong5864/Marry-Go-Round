import { useEffect, useState } from 'react';
import { Header } from './Header';
import { UserList } from './split-chat/UserList';
import { ChatWindow } from './split-chat/ChatWindow';
import { getChatRooms, MatchedUser } from '../../api/chat';

interface SplitChatInterfaceProps {
  onExit: () => void;
  onHomeClick: () => void;
  onProfileClick: () => void;
  onSignupClick: () => void;
  onPasswordResetClick: () => void;
  isLoggedIn: boolean;
  onLoginToggle: () => void;
  notificationCount?: number;
  onNotificationNavigate?: (route: string) => void;
}

export function SplitChatInterface({
  onHomeClick,
  onProfileClick,
  onSignupClick,
  onPasswordResetClick,
  isLoggedIn,
  onLoginToggle,
  notificationCount = 0,
  onNotificationNavigate,
}: SplitChatInterfaceProps) {
  const [matchedUsers, setMatchedUsers] = useState<MatchedUser[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [isLoadingRooms, setIsLoadingRooms] = useState(true);

  useEffect(() => {
    const loadRooms = async () => {
      try {
        setIsLoadingRooms(true);
        const rooms = await getChatRooms();
        setMatchedUsers(rooms);
        setSelectedUserId((currentId) => currentId ?? rooms[0]?.id ?? null);
      } catch (error) {
        console.error('Failed to load chat rooms', error);
      } finally {
        setIsLoadingRooms(false);
      }
    };

    loadRooms();
  }, []);

  const selectedUser = matchedUsers.find((user) => user.id === selectedUserId);

  const handleExitClick = () => {
    setSelectedUserId(null);
  };

  return (
    <div className="bg-background text-on-background font-body-md h-screen w-full overflow-hidden flex flex-col pt-20">
      <Header
        isLoggedIn={isLoggedIn}
        onLoginToggle={onLoginToggle}
        onChatClick={() => {}}
        onHomeClick={onHomeClick}
        onProfileClick={onProfileClick}
        onSignupClick={onSignupClick}
        onPasswordResetClick={onPasswordResetClick}
        notificationCount={notificationCount}
        activeTab="chat"
        onNotificationNavigate={onNotificationNavigate}
      />

      <main className="flex-grow flex flex-col md:flex-row max-w-7xl mx-auto w-full overflow-hidden px-4 md:px-0 gap-0 border border-zinc-200 md:border-t-0 md:border-b-0 md:my-0 shadow-sm md:shadow-none bg-surface-container-lowest">
        <UserList
          users={matchedUsers}
          selectedUserId={selectedUserId}
          onSelectUser={setSelectedUserId}
          isLoading={isLoadingRooms}
        />

        <ChatWindow
          selectedUser={selectedUser}
          onExit={handleExitClick}
        />
      </main>
    </div>
  );
}
