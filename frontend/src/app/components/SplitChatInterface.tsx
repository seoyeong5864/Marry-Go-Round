import { useEffect, useState } from 'react';
import { UserList } from './split-chat/UserList';
import { ChatWindow } from './split-chat/ChatWindow';
import { getChatRooms, MatchedUser } from '../../api/chat';
import { useNotificationsOptional } from '../../notifications/NotificationContext';

export function SplitChatInterface() {
  const [matchedUsers, setMatchedUsers] = useState<MatchedUser[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [isLoadingRooms, setIsLoadingRooms] = useState(true);
  const notifications = useNotificationsOptional();

  useEffect(() => {
    const loadRooms = async () => {
      try {
        setIsLoadingRooms(true);
        const rooms = await getChatRooms();
        setMatchedUsers(rooms);
        setSelectedUserId((currentId) => currentId ?? null);
      } catch (error) {
        console.error('Failed to load chat rooms', error);
      } finally {
        setIsLoadingRooms(false);
      }
    };

    loadRooms();
  }, []);

  const selectedUser = matchedUsers.find((user) => user.id === selectedUserId);

  useEffect(() => {
    notifications?.setActiveChatRoomId(selectedUser?.roomId ?? null);
    return () => notifications?.setActiveChatRoomId(null);
  }, [selectedUser?.roomId, notifications]);

  const handleExitClick = () => {
    setSelectedUserId(null);
  };

  return (
    <div className="w-full overflow-hidden flex flex-col h-[calc(100vh-4rem)]">
      <main className="flex-1 flex flex-col md:flex-row w-full overflow-hidden bg-surface-container-lowest">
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
