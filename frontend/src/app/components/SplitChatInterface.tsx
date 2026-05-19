import { useEffect, useState, useRef } from 'react';
import { useSearchParams } from 'react-router';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { UserList } from './split-chat/UserList';
import { ChatWindow } from './split-chat/ChatWindow';
import { getChatRooms, MatchedUser } from '../../api/chat';
import { useNotificationsOptional } from '../../notifications/NotificationContext';

export function SplitChatInterface() {
  const [searchParams, setSearchParams] = useSearchParams();
  const pendingRoomId = searchParams.get('room');
  const [matchedUsers, setMatchedUsers] = useState<MatchedUser[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [isLoadingRooms, setIsLoadingRooms] = useState(true);
  const [isConnected, setIsConnected] = useState(false);
  const stompClientRef = useRef<Client | null>(null);
  const notifications = useNotificationsOptional();

  // 앱 진입 시 WebSocket 연결
  useEffect(() => {
    const accessToken = localStorage.getItem('accessToken');

    const client = new Client({
      webSocketFactory: () => new SockJS(import.meta.env.VITE_WS_URL ?? 'https://marrygoround.co.kr/ws'),
      connectHeaders: {
        Authorization: `Bearer ${accessToken}`,
      },
      reconnectDelay: 5000,
      onConnect: () => {
        setIsConnected(true);
      },
    });

    client.activate();
    stompClientRef.current = client;

    return () => {
      client.deactivate();
      stompClientRef.current = null;
      setIsConnected(false);
    };
  }, []);

  useEffect(() => {
    const loadRooms = async () => {
      try {
        setIsLoadingRooms(true);
        const rooms = await getChatRooms();
        setMatchedUsers(rooms);
      } catch (error) {
        console.error('Failed to load chat rooms', error);
      } finally {
        setIsLoadingRooms(false);
      }
    };

    loadRooms();
  }, []);

  useEffect(() => {
    if (!pendingRoomId || isLoadingRooms || matchedUsers.length === 0) return;

    const user = matchedUsers.find((u) => u.roomId === pendingRoomId);
    if (!user) return;

    setSelectedUserId(user.id);
    setSearchParams({}, { replace: true });
  }, [pendingRoomId, matchedUsers, isLoadingRooms, setSearchParams]);

  const selectedUser = matchedUsers.find((user) => user.id === selectedUserId);

  const setActiveChatRoomIdRef = useRef(notifications?.setActiveChatRoomId);
  setActiveChatRoomIdRef.current = notifications?.setActiveChatRoomId;

  useEffect(() => {
    const roomId = selectedUser?.roomId ?? null;
    setActiveChatRoomIdRef.current?.(roomId);
    return () => setActiveChatRoomIdRef.current?.(null);
  }, [selectedUser?.roomId]);

  const handleExitClick = () => {
    setSelectedUserId(null);
  };

  return (
    <div className="w-full overflow-hidden flex flex-col h-[calc(100vh-88px)] mt-[88px]">
      <main className="flex-1 flex flex-col md:flex-row w-full overflow-hidden bg-surface-container-lowest">
        <UserList
          users={matchedUsers}
          selectedUserId={selectedUserId}
          onSelectUser={setSelectedUserId}
          isLoading={isLoadingRooms}
        />

        <ChatWindow
          selectedUser={selectedUser}
          stompClient={stompClientRef}
          isConnected={isConnected}
          onExit={handleExitClick}
        />
      </main>
    </div>
  );
}
