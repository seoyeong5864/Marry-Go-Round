// 채팅방 목록 폴링으로 새 메시지 인앱 알림 생성 (목록 API만 사용)
import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';
import { getChatRooms } from '../api/chat';
import {
  consumeSuppressNextChatNotificationPoll,
  getChatRoomSnapshot,
  isOwnRecentLastMessage,
  quietSyncChatSnapshots,
  setChatRoomSnapshot,
  suppressNextChatNotificationPoll,
} from './chatNotificationSync';
import { useNotificationsOptional } from './NotificationContext';

const POLL_INTERVAL_MS = 60_000;
const MIN_POLL_GAP_MS = 5_000;

export function useChatNotificationPoller(enabled: boolean) {
  const location = useLocation();
  const notifications = useNotificationsOptional();
  const pathname = location.pathname;
  const initializedRef = useRef(false);
  const prevPathnameRef = useRef(pathname);
  const pollingRef = useRef(false);
  const lastPollAtRef = useRef(0);

  const addNotificationRef = useRef(notifications?.addNotification);
  addNotificationRef.current = notifications?.addNotification;

  const activeChatRoomIdRef = useRef(notifications?.activeChatRoomId ?? null);
  activeChatRoomIdRef.current = notifications?.activeChatRoomId ?? null;
  const activeChatRoomId = notifications?.activeChatRoomId ?? null;

  useEffect(() => {
    if (!enabled || !notifications) return;

    const wasOnSplitChat = prevPathnameRef.current.startsWith('/split-chat');
    const isLeavingSplitChat = wasOnSplitChat && !pathname.startsWith('/split-chat');
    prevPathnameRef.current = pathname;

    if (isLeavingSplitChat) {
      suppressNextChatNotificationPoll();
      void quietSyncChatSnapshots(getChatRooms);
    }

    let cancelled = false;

    const poll = async () => {
      if (pollingRef.current) return;
      const now = Date.now();
      if (now - lastPollAtRef.current < MIN_POLL_GAP_MS) return;

      pollingRef.current = true;
      lastPollAtRef.current = now;

      try {
        const rooms = await getChatRooms();
        if (cancelled) return;

        const isOnSplitChat = pathname.startsWith('/split-chat');
        const focusedRoomId = activeChatRoomIdRef.current;
        const skipNotify = consumeSuppressNextChatNotificationPoll();

        for (const room of rooms) {
          const prev = getChatRoomSnapshot(room.roomId);
          const description = `${room.name}님: ${room.lastMessage || '새 메시지'}`;
          const ownLastMessage = isOwnRecentLastMessage(room.roomId, room.lastMessage);

          const shouldNotify = () =>
            !skipNotify &&
            !ownLastMessage &&
            !(isOnSplitChat && focusedRoomId === room.roomId);

          if (!initializedRef.current) {
            if (room.unreadCount > 0 && shouldNotify()) {
              addNotificationRef.current?.({
                type: 'message',
                title: '새 메시지',
                description,
                actionRoute: 'splitChat',
                actionChatRoomId: room.roomId,
                dedupeKey: `chat:unread:${room.roomId}:${room.unreadCount}`,
              });
            }
          } else if (room.unreadCount > (prev?.unreadCount ?? 0) && shouldNotify()) {
            addNotificationRef.current?.({
              type: 'message',
              title: '새 메시지',
              description,
              actionRoute: 'splitChat',
              actionChatRoomId: room.roomId,
              dedupeKey: `chat:unread:${room.roomId}:${room.unreadCount}`,
            });
          } else if (
            room.lastMessage &&
            room.lastMessage !== prev?.lastMessage &&
            shouldNotify()
          ) {
            addNotificationRef.current?.({
              type: 'message',
              title: '새 메시지',
              description,
              actionRoute: 'splitChat',
              actionChatRoomId: room.roomId,
              dedupeKey: `chat:msg:${room.roomId}:${room.lastMessage}`,
            });
          }

          setChatRoomSnapshot(room.roomId, {
            unreadCount: room.unreadCount,
            lastMessage: room.lastMessage,
          });
        }

        initializedRef.current = true;
      } catch (error) {
        console.error('Chat notification poll failed', error);
      } finally {
        pollingRef.current = false;
      }
    };

    poll();
    const interval = setInterval(poll, POLL_INTERVAL_MS);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [enabled, pathname, activeChatRoomId]);
}
