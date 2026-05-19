// 세션 타이머 API 기준 로테이션·세션 시작 인앱 알림 스케줄
import { useEffect, useRef, type MutableRefObject } from 'react';
import { getSessionTimer } from '../api/session';
import { useNotificationsOptional } from './NotificationContext';
import { getActiveSessionId } from './notificationStore';

type ScheduledHandle = ReturnType<typeof setTimeout>;

function scheduleAt(
  fireAtMs: number,
  handlers: MutableRefObject<ScheduledHandle[]>,
  cb: () => void,
) {
  const delay = fireAtMs - Date.now();
  if (delay < 0) return;
  const handle = setTimeout(cb, delay);
  handlers.current.push(handle);
}

export function useSessionNotificationScheduler(sessionId: string | null, enabled: boolean) {
  const notifications = useNotificationsOptional();
  const timersRef = useRef<ScheduledHandle[]>([]);
  const addNotificationRef = useRef(notifications?.addNotification);
  const trackSessionRef = useRef(notifications?.trackSession);

  addNotificationRef.current = notifications?.addNotification;
  trackSessionRef.current = notifications?.trackSession;

  useEffect(() => {
    if (!enabled || !sessionId) return;

    trackSessionRef.current?.(sessionId);

    let cancelled = false;

    const clearTimers = () => {
      timersRef.current.forEach(clearTimeout);
      timersRef.current = [];
    };

    const run = async () => {
      clearTimers();
      try {
        const timer = await getSessionTimer(sessionId);
        if (cancelled) return;

        const serverNow = new Date(timer.serverTime).getTime();
        const skew = Date.now() - serverNow;
        const scheduledAt = new Date(timer.scheduledAt).getTime();
        const roundMs = timer.roundDurationMin * 60_000;

        const push = (
          fireAt: number,
          dedupeKey: string,
          title: string,
          description: string,
          actionRoute = 'waitingRoom',
        ) => {
          scheduleAt(fireAt + skew, timersRef, () => {
            addNotificationRef.current?.({
              type: 'session',
              title,
              description,
              actionRoute,
              dedupeKey,
            });
          });
        };

        push(
          scheduledAt - 5 * 60_000,
          `session:${sessionId}:t-5m`,
          '소개팅 세션 시작 예정',
          '5분 후 소개팅 세션이 시작됩니다. 대기실에서 준비해 주세요.',
        );
        push(
          scheduledAt - 60_000,
          `session:${sessionId}:t-1m`,
          '소개팅 세션 곧 시작',
          '1분 후 세션이 시작됩니다. 대기실로 이동해 주세요.',
        );
        push(
          scheduledAt,
          `session:${sessionId}:start`,
          '소개팅 세션이 시작되었습니다',
          '지금 대기실에 입장할 수 있습니다.',
        );

        for (let round = 2; round <= timer.totalRounds; round += 1) {
          const roundStart = scheduledAt + (round - 1) * roundMs;
          push(
            roundStart,
            `session:${sessionId}:round:${round}`,
            `라운드 ${round} 시작`,
            `${round}번째 로테이션이 시작됩니다.`,
            'videoCall',
          );
        }
      } catch (error) {
        console.error('Failed to schedule session notifications', error);
      }
    };

    run();

    return () => {
      cancelled = true;
      clearTimers();
    };
  }, [sessionId, enabled]);
}

/** URL·내 세션 상태에서 sessionId 추출 */
export function resolveSessionIdFromPath(pathname: string): string | null {
  const match = pathname.match(/\/(?:waiting-room|video-call|voting)\/([^/?]+)/);
  return match?.[1] ?? getActiveSessionId();
}
