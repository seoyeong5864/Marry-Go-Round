// 로그인 사용자 대상 세션·채팅 알림 폴링·스케줄을 마운트하는 컴포넌트
import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import { getMySessionStatus } from '../api/session';
import { resolveSessionIdFromPath, useSessionNotificationScheduler } from './useSessionNotificationScheduler';
import { useChatNotificationPoller } from './useChatNotificationPoller';
import { useNotificationsOptional } from './NotificationContext';

export function NotificationListeners({ enabled }: { enabled: boolean }) {
  const location = useLocation();
  const notifications = useNotificationsOptional();
  const trackSessionRef = useRef(notifications?.trackSession);
  trackSessionRef.current = notifications?.trackSession;

  const [sessionId, setSessionId] = useState<string | null>(() =>
    resolveSessionIdFromPath(location.pathname),
  );

  useEffect(() => {
    const fromPath = resolveSessionIdFromPath(location.pathname);
    if (fromPath) {
      setSessionId(fromPath);
      trackSessionRef.current?.(fromPath);
      return;
    }

    let cancelled = false;
    const load = async () => {
      try {
        const status = await getMySessionStatus();
        if (cancelled) return;
        const id = status.sessionId ?? null;
        setSessionId(id);
        trackSessionRef.current?.(id);
      } catch {
        if (!cancelled) setSessionId(null);
      }
    };

    load();
    const interval = setInterval(load, 60_000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [location.pathname]);

  useSessionNotificationScheduler(sessionId, enabled);
  useChatNotificationPoller(enabled);

  return null;
}
