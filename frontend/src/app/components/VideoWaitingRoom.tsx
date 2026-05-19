import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router';
import { OpenVidu, Publisher } from 'openvidu-browser';

import { getCurrentRound, getOpenViduToken, getSessionMemo, updateSessionMemo } from '../../api/session';
import {
  fastForwardDurationSeconds,
  isFastForwardMockMode,
} from './video-fast-forward-mode';

interface VideoWaitingRoomProps {
  sessionId?: string;
  onClose?: () => void;
  onEnter?: () => void;
}

export function VideoWaitingRoom({ sessionId: propSessionId, onClose }: VideoWaitingRoomProps) {
  const { sessionId: paramSessionId } = useParams<{ sessionId: string }>();
  const sessionId = propSessionId || paramSessionId;
  const navigate = useNavigate();
  const [memo, setMemo] = useState('');
  const isMemoLoaded = useRef(false);
  const isEnteringVideoCall = useRef(false);

  // OpenVidu Token State
  const [openViduToken, setOpenViduToken] = useState<string | null>(null);
  const [isTokenLoading, setIsTokenLoading] = useState(true);

  // 🚀 남은 시간(초)을 관리하는 상태
  const [remainSeconds, setRemainSeconds] = useState<number | null>(null);

  // 카메라 상태 관리
  const videoRef = useRef<HTMLVideoElement>(null);
  const [publisher, setPublisher] = useState<Publisher | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);

  // ──────────────────────────────────────────────────────────
  // 0️⃣ 토큰 발급 로직
  // ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (!sessionId) {
      alert('세션 정보를 찾을 수 없습니다.');
      navigate('/lobby');
      return;
    }

    const fetchToken = async () => {
      if (isFastForwardMockMode) {
        setIsTokenLoading(false);
        setOpenViduToken(null);
        setRemainSeconds(fastForwardDurationSeconds);
        return;
      }

      try {
        setIsTokenLoading(true);
        const data = await getOpenViduToken(sessionId);
        setOpenViduToken(data.openViduToken);
        
        // 🚀 [수정] 백엔드가 내려준 진짜 남은 시간(대기방 10분 or 라운드간 1분)으로 세팅
        if (isFastForwardMockMode) {
          setRemainSeconds(fastForwardDurationSeconds);
        } else if (data.remainSeconds > 0) {
          setRemainSeconds(data.remainSeconds);
        } else {
          setRemainSeconds(0);
        }
      } catch (error: any) {
        console.error('토큰 발급 실패:', error);
        alert('아직 대기방에 입장할 수 없거나 접근 권한이 없습니다.');
        navigate('/lobby');
      } finally {
        setIsTokenLoading(false);
      }
    };

    fetchToken();
  }, [sessionId, navigate]);

  // 🚀 계산된 남은 시간부터 1초씩 깎아내려가는 클라이언트 타이머
  useEffect(() => {
    if (remainSeconds === null || remainSeconds <= 0) return;

    const interval = setInterval(() => {
      setRemainSeconds((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [remainSeconds]);

  // 🚀 0초가 되면 라운드가 실제로 시작됐을 때만 화상 통화로 이동 (라운드 간 대기는 대기방 유지)
  useEffect(() => {
    if (remainSeconds !== 0 || !sessionId) return;
    if (isEnteringVideoCall.current) return;
    isEnteringVideoCall.current = true;

    const enterVideoCallWhenRoundStarts = async () => {
      try {
        await updateSessionMemo(sessionId, memo);
        const round = await getCurrentRound(sessionId);
        if (round.roomType === 'ROUND') {
          navigate(`/video-call/${sessionId}`);
          return;
        }
        isEnteringVideoCall.current = false;
        const token = await getOpenViduToken(sessionId);
        if (token.remainSeconds > 0) {
          setRemainSeconds(token.remainSeconds);
        }
      } catch (error) {
        console.error('라운드 시작 확인 실패:', error);
        isEnteringVideoCall.current = false;
      }
    };

    enterVideoCallWhenRoundStarts();
  }, [memo, remainSeconds, sessionId, navigate]);

  useEffect(() => {
    if (!sessionId) return;

    isMemoLoaded.current = false;
    getSessionMemo(sessionId)
      .then((response) => {
        setMemo(response.content ?? '');
        window.setTimeout(() => {
          isMemoLoaded.current = true;
        }, 100);
      })
      .catch((error) => {
        console.error('대기방 메모 조회 실패:', error);
        isMemoLoaded.current = true;
      });
  }, [sessionId]);

  useEffect(() => {
    if (!sessionId || !isMemoLoaded.current) return;

    const saveTimer = window.setTimeout(() => {
      updateSessionMemo(sessionId, memo).catch((error) => {
        console.error('대기방 메모 저장 실패:', error);
      });
    }, 500);

    return () => window.clearTimeout(saveTimer);
  }, [memo, sessionId]);

  // ──────────────────────────────────────────────────────────
  // 2️⃣ OpenVidu 로컬 카메라 켜기 (대기실 거울)
  // ──────────────────────────────────────────────────────────
  useEffect(() => {
    const ov = new OpenVidu();
    let pub: Publisher;

    const initCamera = async () => {
      try {
        pub = await ov.initPublisherAsync(undefined, {
          audioSource: undefined,
          videoSource: undefined,
          publishAudio: true,
          publishVideo: true,
          resolution: '1280x720',
          frameRate: 30,
          insertMode: 'APPEND',
          mirror: true,
        });
        setPublisher(pub);
      } catch (error: any) {
        if (error.name === 'DEVICE_ACCESS_DENIED') {
          setCameraError('브라우저 설정에서 카메라 권한을 허용해주세요.');
        } else {
          setCameraError('카메라 장치를 찾을 수 없습니다.');
        }
      }
    };

    initCamera();

    // 컴포넌트 꺼질 때 카메라 불빛 끄기 (메모리 누수 방지)
    return () => {
      if (pub) {
        pub.stream.getMediaStream().getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  useEffect(() => {
    if (publisher && videoRef.current) {
      publisher.addVideoElement(videoRef.current);
    }
  }, [publisher]);

  const formatTime = (secs: number | null) => {
    if (secs === null) return '00:00';
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  if (isTokenLoading) {
    return (
      <div className="h-[calc(100vh-64px)] w-full flex items-center justify-center font-sans bg-zinc-50">
        <div className="flex flex-col items-center gap-4 text-zinc-500">
          <span className="material-symbols-outlined text-[60px] animate-pulse">cloud_sync</span>
          <p className="text-lg font-medium">화상 서버에 연결 중입니다...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-64px)] w-full flex overflow-hidden font-sans" onClick={onClose ? undefined : undefined}>

      {/* ─── Camera Preview Area ─── */}
      <div className="flex-1 flex flex-col px-8 py-6 min-w-0 overflow-hidden">
        <div className="flex-1 relative overflow-hidden rounded-[20px] bg-zinc-900 flex items-center justify-center min-h-0 border border-white/60 shadow-sm">
          {publisher ? (
            <video ref={videoRef} autoPlay playsInline className="absolute inset-0 w-full h-full object-cover" />
          ) : cameraError ? (
            <div className="flex flex-col items-center gap-4 z-10 select-none text-red-400">
              <span className="material-symbols-outlined text-[60px]">videocam_off</span>
              <span className="text-sm font-medium">{cameraError}</span>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4 opacity-60 z-10 select-none text-zinc-400">
              <span className="material-symbols-outlined text-[90px]">videocam</span>
              <span className="text-sm font-medium animate-pulse">카메라 켜는 중...</span>
            </div>
          )}
        </div>
      </div>

      {/* ─── Right Panel ─── */}
      <div className="w-[320px] shrink-0 flex flex-col gap-4 py-6 px-5 overflow-hidden bg-white/60 backdrop-blur-2xl border-l border-white/50">
        <div className="shrink-0 flex flex-col items-center gap-3">
          <span className="text-xs font-bold text-zinc-400 tracking-widest uppercase">다음 매칭까지</span>
          <div className="flex items-center gap-3">

            {/* Heart Hourglass SVG */}
            <div className="w-10 h-14 shrink-0">
              <svg viewBox="0 0 64 80" className="w-full h-full overflow-visible" fill="none" xmlns="http://www.w3.org/2000/svg">
                <line x1="14" y1="6" x2="50" y2="6" stroke="#f472b6" strokeWidth="5" strokeLinecap="round" />
                <line x1="14" y1="74" x2="50" y2="74" stroke="#f472b6" strokeWidth="5" strokeLinecap="round" />
                <path d="M18 8 C18 30, 30 38, 32 40 C34 38, 46 30, 46 8" stroke="#fbcfe8" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M18 72 C18 50, 30 42, 32 40 C34 42, 46 50, 46 72" stroke="#fbcfe8" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="32" cy="45" r="2.5" fill="#f472b6" className="animate-[fall_1.5s_infinite_linear]" />
                <circle cx="32" cy="35" r="2.5" fill="#f472b6" className="animate-[fall_1.5s_infinite_linear_0.75s]" />
                <path className="animate-pulse" style={{ transformBox: 'fill-box', transformOrigin: 'center' }} d="M32 68 C32 68, 22 57, 22 51 C22 46, 26 43, 30.5 43 C33 43, 35 44.5, 36 46 C37 44.5, 39 43, 41.5 43 C46 43, 50 46, 50 51 C50 57, 32 68, 32 68 Z" fill="url(#hgWR)" />
                <defs>
                  <linearGradient id="hgWR" x1="22" y1="43" x2="50" y2="68" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#f472b6" /><stop offset="1" stopColor="#fb7185" />
                  </linearGradient>
                </defs>
                <style>{`@keyframes fall{0%{transform:translateY(-12px);opacity:0}20%{opacity:1}80%{opacity:1}100%{transform:translateY(22px);opacity:0}}`}</style>
              </svg>
            </div>

            {/* 🚀 받아온 시간으로 변환된 타이머 표시! */}
            <span className="text-[48px] leading-none font-black text-zinc-800 tracking-tighter font-display-lg">
              {formatTime(remainSeconds)}
            </span>
          </div>
        </div>

        <hr className="border-zinc-200 shrink-0" />

        <div className="flex-1 min-h-0 flex flex-col gap-3">
          <div className="flex items-center gap-2 shrink-0">
            <span className="material-symbols-outlined text-primary-400 text-[18px]">edit_note</span>
            <h3 className="text-sm font-bold text-zinc-700">메모</h3>
          </div>
          <textarea
            value={memo}
            onChange={e => setMemo(e.target.value)}
            placeholder="대화 내용이나 기억하고 싶은 점을 적어보세요."
            className="flex-1 min-h-0 w-full bg-zinc-50 rounded-2xl p-4 text-zinc-700 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary-200 border border-zinc-100 transition-all placeholder:text-zinc-400"
          />
        </div>
      </div>
    </div>
  );
}
