import { useMemo, useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { WebcamPreview } from './waiting-room/WebcamPreview';
import { DeviceStatusPanel } from './waiting-room/DeviceStatusPanel';
import { CountdownTimer } from './waiting-room/CountdownTimer';
import { MemoArea } from './waiting-room/MemoArea';
import { Heart } from 'lucide-react';
import { enterSession, getWaitingRoomSession, WaitingRoomSession } from '../../api/session';

interface VideoWaitingRoomProps {
  onClose: () => void;
  onEnter: () => void;
}

export function VideoWaitingRoom({ onClose, onEnter }: VideoWaitingRoomProps) {
  const [cameraOn, setCameraOn] = useState(true);
  const [micOn, setMicOn] = useState(true);
  const [micLevel, setMicLevel] = useState(0);
  const [memo, setMemo] = useState('');
  const [session, setSession] = useState<WaitingRoomSession | null>(null);
  const [isLoadingSession, setIsLoadingSession] = useState(true);
  const [isEntering, setIsEntering] = useState(false);

  const sessionTimes = useMemo(() => {
    const startTime = session ? new Date(session.startsAt) : new Date(Date.now() + 10 * 60 * 1000);

    return {
      sessionStartTime: startTime,
      entryOpenTime: session ? new Date(session.entryOpensAt) : new Date(startTime.getTime() - 10 * 60 * 1000),
      entryCloseTime: session ? new Date(session.entryClosesAt) : startTime,
    };
  }, [session]);

  const { sessionStartTime, entryOpenTime, entryCloseTime } = sessionTimes;

  const [currentTime, setCurrentTime] = useState(new Date());
  const [entryStatus, setEntryStatus] = useState<'before' | 'open' | 'closed'>('before');

  useEffect(() => {
    const loadWaitingRoom = async () => {
      try {
        setIsLoadingSession(true);
        const data = await getWaitingRoomSession();
        setSession(data);
      } catch (error) {
        console.error('Failed to load waiting room session', error);
        alert('세션 정보를 불러오지 못했습니다. 잠시 후 다시 시도해주세요.');
      } finally {
        setIsLoadingSession(false);
      }
    };

    loadWaitingRoom();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now);
      if (now < entryOpenTime) {
        setEntryStatus('before');
      } else if (now >= entryOpenTime && now < entryCloseTime) {
        setEntryStatus('open');
      } else {
        setEntryStatus('closed');
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [entryCloseTime, entryOpenTime]);

  useEffect(() => {
    if (!micOn) {
      setMicLevel(0);
      return;
    }
    const interval = setInterval(() => {
      setMicLevel(Math.random() * 100);
    }, 100);
    return () => clearInterval(interval);
  }, [micOn]);

  const isReady = cameraOn && micOn;
  const canEnter = entryStatus === 'open' && isReady && !isLoadingSession && !isEntering;

  const getStatusMessage = () => {
    if (entryStatus === 'before') return '시작 10분 전부터 입장 가능합니다';
    if (entryStatus === 'open') return '현재 입장 가능 상태';
    return '입장 마감';
  };

  const handleEnter = async () => {
    if (!canEnter) return;

    try {
      setIsEntering(true);
      await enterSession(session?.id ?? 'featured-session', memo);
      onEnter();
    } catch (error) {
      console.error('Failed to enter session', error);
      alert('세션 입장 처리에 실패했습니다. 잠시 후 다시 시도해주세요.');
    } finally {
      setIsEntering(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-zinc-50 flex flex-col">
      {/* Header */}
      <nav className="fixed top-0 w-full z-50 bg-white border-b border-zinc-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] antialiased">
        <div className="flex justify-between items-center max-w-7xl mx-auto px-6 h-20">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="Marry Go Round 로고" className="h-8 w-auto object-contain" />
            <span className="text-xl font-bold tracking-tight text-primary-600 font-display-lg hidden md:block flex items-center gap-1">
              M<Heart className="w-4 h-4 inline fill-[#ba1a1a] text-[#ba1a1a]" />RRY Go Round
            </span>
          </div>
          <div className="flex items-center gap-6">
            <CountdownTimer
              sessionStartTime={sessionStartTime}
              currentTime={currentTime}
              statusMessage={getStatusMessage()}
              entryStatus={entryStatus}
            />
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-zinc-100 text-zinc-500 hover:text-zinc-700 transition-all active:scale-95"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="flex-1 flex gap-4 p-6 pt-24 max-w-7xl mx-auto w-full">
        {/* Left: Webcam + Memo + Button */}
        <div className="flex-1 flex flex-col gap-4 min-w-0">
          <div className="bg-white rounded-2xl shadow-sm border border-zinc-100 p-5">
            <p className="font-label-md text-sm text-primary-600 mb-1">
              {isLoadingSession ? '세션 정보를 확인 중입니다' : getStatusMessage()}
            </p>
            <h1 className="font-headline-md text-2xl text-on-surface">
              {session?.title ?? '온라인 소개팅 대기실'}
            </h1>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-zinc-100 overflow-hidden flex-1">
            <WebcamPreview cameraOn={cameraOn} />
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-zinc-100 p-5">
            <MemoArea
              value={memo}
              placeholder={session?.memoPlaceholder}
              onChange={setMemo}
            />
            <button
              onClick={handleEnter}
              disabled={!canEnter}
              className={`mt-4 w-full py-4 rounded-xl font-label-md text-label-md transition-all active:scale-95 ${
                canEnter
                  ? 'bg-primary-600 text-white hover:bg-primary-700 shadow-[0_4px_14px_rgba(219,39,119,0.3)]'
                  : 'bg-zinc-100 text-zinc-400 cursor-not-allowed'
              }`}
            >
              {isLoadingSession
                ? '세션 확인 중...'
                : isEntering
                ? '입장 처리 중...'
                : entryStatus === 'before'
                ? '입장 대기 중...'
                : entryStatus === 'closed'
                ? '입장 마감됨'
                : isReady
                ? '입장하기'
                : '카메라와 마이크를 켜주세요'}
            </button>
            {entryStatus === 'open' && !isReady && (
              <p className="text-center text-sm text-yellow-700 bg-yellow-50 border border-yellow-200 py-2 px-4 rounded-xl mt-3 font-body-md">
                ⚠️ 카메라와 마이크를 모두 켜야 입장할 수 있습니다
              </p>
            )}
          </div>
        </div>

        {/* Right: Device Status */}
        <div className="w-80 shrink-0 bg-white rounded-2xl shadow-sm border border-zinc-100 overflow-y-auto">
          <DeviceStatusPanel
            cameraOn={cameraOn}
            micOn={micOn}
            micLevel={micLevel}
            tips={session?.deviceTips}
            onCameraToggle={() => setCameraOn(!cameraOn)}
            onMicToggle={() => setMicOn(!micOn)}
          />
        </div>
      </div>
    </div>
  );
}
