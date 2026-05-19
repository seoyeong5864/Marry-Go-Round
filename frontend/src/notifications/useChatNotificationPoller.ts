// 채팅방 목록·메시지 폴링으로 새 메시지 인앱 알림 생성
import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';
import { getChatMessages, getChatRooms, type MatchedUser } from '../api/chat';
import { useNotificationsOptional } from './NotificationContext';

const POLL_INTERVAL_MS = 20_000;

type RoomSnapshot = {
  unreadCount: number;
  lastMessage: string;
  lastMessageId: number | null;
};

export function useChatNotificationPoller(enabled: boolean) {
  const location = useLocation();
  const notifications = useNotificationsOptional();
  const snapshotRef = useRef<Record<string, RoomSnapshot>>({});
  const initializedRef = useRef(false);

  useEffect(() => {
    if (!enabled || !notifications) return;

    let cancelled = false;

    const isOnSplitChat = location.pathname.startsWith('/split-chat');
    const activeRoomId = notifications.activeChatRoomId;

    const notifyChat = (room: MatchedUser, description: string, dedupeKey: string) => {
      if (isOnSplitChat && activeRoomId === room.roomId) return;
      notifications.addNotification({
        type: 'message',
        title: '새 메시지',
        description,
        actionRoute: 'splitChat',
        dedupeKey,
      });
    };

    const poll = async () => {
      try {
        const rooms = await getChatRooms();
        if (cancelled) return;

        for (const room of rooms) {
          const prev = snapshotRef.current[room.roomId];
          const description = `${room.name}님: ${room.lastMessage}`;

          if (!initializedRef.current) {
            if (room.unreadCount > 0) {
              notifyChat(
                room,
                description,
                `chat:unread:${room.roomId}:${room.unreadCount}`,
              );
            }
            snapshotRef.current[room.roomId] = {
              unreadCount: room.unreadCount,
              lastMessage: room.lastMessage,
              lastMessageId: null,
            };
            continue;
          }

          if (room.unreadCount > (prev?.unreadCount ?? 0)) {
            notifyChat(room, description, `chat:unread:${room.roomId}:${room.unreadCount}`);
          } else if (room.lastMessage !== prev?.lastMessage) {
            notifyChat(room, description, `chat:msg:${room.roomId}:${room.lastMessage}`);
          }

          try {
            const messages = await getChatMessages(room.roomId);
            const lastOther = [...messages].reverse().find((m) => m.sender === 'other');
            const prevLastId = snapshotRef.current[room.roomId]?.lastMessageId ?? null;

            if (
              lastOther &&
              lastOther.id !== prevLastId &&
              prevLastId !== null &&
              !(isOnSplitChat && activeRoomId === room.roomId)
            ) {
              notifications.addNotification({
                type: 'message',
                title: '새 메시지',
                description: `${room.name}님: ${lastOther.text}`,
                actionRoute: 'splitChat',
                dedupeKey: `chat:msgId:${room.roomId}:${lastOther.id}`,
              });
            }

            snapshotRef.current[room.roomId] = {
              unreadCount: room.unreadCount,
              lastMessage: room.lastMessage,
              lastMessageId: lastOther?.id ?? null,
            };
          } catch {
            snapshotRef.current[room.roomId] = {
              unreadCount: room.unreadCount,
              lastMessage: room.lastMessage,
              lastMessageId: prev?.lastMessageId ?? null,
            };
          }
        }

        initializedRef.current = true;
      } catch (error) {
        console.error('Chat notification poll failed', error);
      }
    };

    poll();
    const interval = setInterval(poll, POLL_INTERVAL_MS);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [
    enabled,
    notifications,
    location.pathname,
    notifications?.activeChatRoomId,
  ]);
}
