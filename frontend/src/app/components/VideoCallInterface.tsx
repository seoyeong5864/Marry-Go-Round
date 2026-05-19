import { useState, useEffect, useRef, useCallback } from 'react';
// 🚀 [추가] 오픈비두 라이브러리 임포트 (npm install openvidu-browser 하셨죠?)
import { OpenVidu, Session as OVSession, Publisher, Subscriber } from 'openvidu-browser';
// 🚀 [추가] api.ts 파일 경로에 맞게 수정해주세요!
import { getOpenViduToken, getCurrentRound, getSessionMemo, updateSessionMemo, reportUser } from '../../api/session';
import {
  fastForwardDurationSeconds,
  fastForwardMaxRounds,
  getFastForwardRound,
  isFastForwardMockMode,
  resetFastForwardRound,
  setFastForwardRound,
} from './video-fast-forward-mode';

import { useParams, useNavigate } from 'react-router';
import { toast } from 'sonner';

interface VideoCallInterfaceProps {
  sessionId?: string; // 🚀 [추가] 입장할 방 ID를 받아야 합니다
  onExit?: () => void;
}

// ─── OpenVidu Video Component (UI 비율 파괴 방지용) ──────────
function OpenViduVideo({ streamManager }: { streamManager: Publisher | Subscriber }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (streamManager && videoRef.current) {
      streamManager.addVideoElement(videoRef.current);
    }
  }, [streamManager]);

  // 🚀 핵심: absolute inset-0 w-full h-full object-cover로 찌그러짐 원천 차단!
  return <video autoPlay={true} ref={videoRef} className="absolute inset-0 w-full h-full object-cover" />;
}

// ─── Mock Data (나중에 프로필 API 연동 시 교체) ────────────────
const partnerImage =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuAzibU0b9Gd_S0SwZ91c4whslhgzkjM4p2pPmUq-nXyWvz0cszPM3sSUup0KM4VkVBHldZ2tLcDCBs4765xkF7nW41MAlFD7nAsImyU-dfp2RJ1HX9PHwQnP676KdrHNSXAVafQXUFW6Rwi9vdPWhzSUzC8UKse-hgpWbjij3MGF85RyX6q9M5GbuHHMQC3bLZ8UevoxMT_iWl3VQm0FPjvUcamMiWmJndWr2GSPtJ3vVERhSTOZDPp29lRyuTNxYKBCWCvEAGYJ2s7';

const mockPartner = {
  name: '지은', age: 28, nickname: 'jieun_28', birthday: '1997.04.12',
  mbti: 'ENFP', physical: '163cm', job: '마케터',
  interests: ['음악', '전시', '카페', '여행'],
  imageUrl: partnerImage,
  intro: '대화를 진심으로 나누는 마케터입니다. 주말에는 예쁜 카페를 찾아다니거나 전시회를 보는 것을 좋아해요.',
};

// ─── Heart Hourglass SVG ─────────────────────────────────────
function HeartHourglass() {
  return (
    <div className="w-10 h-14 shrink-0">
      <svg viewBox="0 0 64 80" className="w-full h-full overflow-visible" fill="none" xmlns="http://www.w3.org/2000/svg">
        <line x1="14" y1="6" x2="50" y2="6" stroke="#f472b6" strokeWidth="5" strokeLinecap="round" />
        <line x1="14" y1="74" x2="50" y2="74" stroke="#f472b6" strokeWidth="5" strokeLinecap="round" />
        <path d="M18 8 C18 30, 30 38, 32 40 C34 38, 46 30, 46 8" stroke="#fbcfe8" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M18 72 C18 50, 30 42, 32 40 C34 42, 46 50, 46 72" stroke="#fbcfe8" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="32" cy="45" r="2.5" fill="#f472b6" className="animate-[fall_1.5s_infinite_linear]" />
        <circle cx="32" cy="35" r="2.5" fill="#f472b6" className="animate-[fall_1.5s_infinite_linear_0.75s]" />
        <path
          className="animate-pulse"
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
          d="M32 68 C32 68, 22 57, 22 51 C22 46, 26 43, 30.5 43 C33 43, 35 44.5, 36 46 C37 44.5, 39 43, 41.5 43 C46 43, 50 46, 50 51 C50 57, 32 68, 32 68 Z"
          fill="url(#hgVC)"
        />
        <defs>
          <linearGradient id="hgVC" x1="22" y1="43" x2="50" y2="68" gradientUnits="userSpaceOnUse">
            <stop stopColor="#f472b6" /><stop offset="1" stopColor="#fb7185" />
          </linearGradient>
        </defs>
        <style>{`@keyframes fall{0%{transform:translateY(-12px);opacity:0}20%{opacity:1}80%{opacity:1}100%{transform:translateY(22px);opacity:0}}`}</style>
      </svg>
    </div>
  );
}

// ─── Pill Label (unified video badge) ────────────────────────
function PillLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="absolute bottom-3 left-3 z-10 bg-black/60 backdrop-blur-sm text-white text-xs px-3 py-1 rounded-full font-semibold select-none">
      {children}
    </span>
  );
}

// ─── Main Component ──────────────────────────────────────────
export function VideoCallInterface({ sessionId: propSessionId, onExit }: VideoCallInterfaceProps) {
  const { sessionId: paramSessionId } = useParams<{ sessionId: string }>();
  const sessionId = propSessionId || paramSessionId;
  const navigate = useNavigate();

  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [memo, setMemo] = useState('');
  const [timeRemaining, setTimeRemaining] = useState(0);
  const isMemoLoaded = useRef(false);

  // 🚀 [추가] OpenVidu 상태 관리
  const [session, setSession] = useState<OVSession | undefined>(undefined);
  const [publisher, setPublisher] = useState<Publisher | undefined>(undefined);
  const [subscriber, setSubscriber] = useState<Subscriber | undefined>(undefined);
  const sessionRef = useRef<OVSession | undefined>(undefined);
  const publisherRef = useRef<Publisher | undefined>(undefined);
  const isNavigatingToVoteRef = useRef(false);

  // 🚀 [추가] 백엔드에서 받아올 실제 파트너 정보 (우선 더미 데이터 연결)
  const [partner, setPartner] = useState(mockPartner);

  // 🚀 [신고 기능 추가] 신고 관련 상태 및 핸들러
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportError, setReportError] = useState('');
  const [partnerUserId, setPartnerUserId] = useState<string | null>(null);
  const [isSubmittingReport, setIsSubmittingReport] = useState(false);

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportReason.trim()) {
      setReportError('신고 사유를 입력해 주세요.');
      return;
    }
    if (!sessionId) return;

    // 만약 파트너 ID가 없는 경우 더미 UUID 제공 (폴백)
    const targetUserId = partnerUserId || '00000000-0000-4000-8000-00000000001b';

    setIsSubmittingReport(true);
    try {
      await reportUser(sessionId, targetUserId, reportReason);
      toast.success('신고가 정상적으로 접수되었습니다.');
      setIsReportModalOpen(false);
      disconnectOpenVidu();
      navigate('/lobby', { replace: true });
    } catch (err) {
      console.error('신고 실패:', err);
      toast.error('신고 접수 중 에러가 발생했습니다.');
    } finally {
      setIsSubmittingReport(false);
    }
  };

  const disconnectOpenVidu = useCallback(() => {
    try {
      const currentPublisher = publisherRef.current;
      if (currentPublisher?.stream?.getMediaStream()) {
        currentPublisher.stream.getMediaStream().getTracks().forEach((track) => track.stop());
      }
    } catch (error) {
      console.warn('OpenVidu publisher stream cleanup failed:', error);
    }

    try {
      sessionRef.current?.disconnect();
    } catch (error) {
      console.warn('OpenVidu session disconnect failed:', error);
    }

    sessionRef.current = undefined;
    publisherRef.current = undefined;
    setSession(undefined);
    setPublisher(undefined);
    setSubscriber(undefined);
  }, []);

  const moveToVotingScreen = useCallback(() => {
    if (!sessionId || sessionId === 'undefined' || isNavigatingToVoteRef.current) return;

    isNavigatingToVoteRef.current = true;
    disconnectOpenVidu();
    resetFastForwardRound(sessionId);
    navigate(`/voting/${sessionId}`, { replace: true });
  }, [disconnectOpenVidu, navigate, sessionId]);

  // 🚀 [추가] 타이머 및 OpenVidu 연결 Effect
  useEffect(() => {
    if (!sessionId || sessionId === 'undefined') {
      alert('세션 정보를 찾을 수 없습니다.');
      navigate('/lobby');
      return;
    }

    let ov: OpenVidu;
    let mySession: OVSession;

    const joinSession = async () => {
      try {
        if (isFastForwardMockMode) {
          setTimeRemaining(fastForwardDurationSeconds);
          return;
        }

        // 1. API 찔러서 토큰 받아오기!
        const tokenRes = await getOpenViduToken(sessionId);
        setTimeRemaining(tokenRes.remainSeconds);
        if (tokenRes.partnerUserId) {
          setPartnerUserId(tokenRes.partnerUserId);
        }

        // 2. OpenVidu 세션 초기화
        ov = new OpenVidu();
        mySession = ov.initSession();
        sessionRef.current = mySession;
        setSession(mySession);

        // 3. 누군가(상대방) 방에 들어오면 화면(Subscriber) 연결
        mySession.on('streamCreated', (event) => {
          const sub = mySession.subscribe(event.stream, undefined);
          setSubscriber(sub);
        });

        // 상대방이 나가면 화면 지우기
        mySession.on('streamDestroyed', () => {
          setSubscriber(undefined);
        });

        // 4. 내 카메라 켜서(Publisher) 준비하기 (방 접속 실패해도 내 화면은 나오도록 먼저 켭니다!)
        const pub = await ov.initPublisherAsync(undefined, {
          audioSource: undefined,
          videoSource: undefined,
          publishAudio: true,
          publishVideo: true,
          resolution: '1280x720', // 고화질!
          frameRate: 30,
          insertMode: 'APPEND',
          mirror: true, // 거울 모드
        });
        setPublisher(pub);
        publisherRef.current = pub;

        // 5. 발급받은 토큰으로 방에 접속하고 내 화면 송출
        await mySession.connect(tokenRes.openViduToken);
        mySession.publish(pub);

      } catch (error) {
        console.error("화상 연결 중 에러 발생:", error);
      }
    };

    joinSession();

    // 6. 컴포넌트 꺼지면(방 나가면) 카메라 끄고 세션 종료
    return () => {
      disconnectOpenVidu();
    };
  }, [disconnectOpenVidu, navigate, sessionId]);

  // 🚀 [수정] 1초 주기 라운드 정보 폴링 및 자동 라우팅
  useEffect(() => {
    if (!sessionId) return;
    if (isFastForwardMockMode) return;

    const t = setInterval(async () => {
      try {
        const res = await getCurrentRound(sessionId);
        setTimeRemaining(res.remainSeconds);

        if (res.opponentUserId) {
          setPartnerUserId(res.opponentUserId);
        }

        // 🚀 [추가] 라운드 간 대기 시간일 경우 대기방으로 리다이렉트
        if (res.roomType === 'WAITING') {
          navigate(`/waiting-room/${sessionId}`);
        }
        // 🚀 [추가] 모든 라운드가 종료된 경우 투표 화면으로 이동
        else if (res.roundStatus === 'END') {
          clearInterval(t);
          moveToVotingScreen();
        }
      } catch (err) {
        console.error("라운드 폴링 에러:", err);
      }
    }, 1000);
    return () => clearInterval(t);
  }, [moveToVotingScreen, sessionId, navigate]);

  useEffect(() => {
    if (!sessionId || !isFastForwardMockMode || isNavigatingToVoteRef.current) return;

    setTimeRemaining(fastForwardDurationSeconds);

    const timer = window.setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev > 1) return prev - 1;

        window.clearInterval(timer);

        const currentRound = getFastForwardRound(sessionId);
        disconnectOpenVidu();

        if (currentRound >= fastForwardMaxRounds) {
          moveToVotingScreen();
        } else {
          setFastForwardRound(sessionId, currentRound + 1);
          navigate(`/waiting-room/${sessionId}`, { replace: true });
        }

        return 0;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [disconnectOpenVidu, moveToVotingScreen, navigate, sessionId]);

  // 🚀 [추가] 메모 불러오기 및 자동 저장 (Debounce 500ms)
  useEffect(() => {
    if (!sessionId) return;
    getSessionMemo(sessionId)
      .then(res => {
        setMemo(res.content);
        setTimeout(() => { isMemoLoaded.current = true; }, 100);
      })
      .catch(err => console.error("메모 조회 실패:", err));
  }, [sessionId]);

  useEffect(() => {
    if (!sessionId || !isMemoLoaded.current) return;
    const handler = setTimeout(() => {
      updateSessionMemo(sessionId, memo).catch(err => console.error("메모 저장 실패:", err));
    }, 500);
    return () => clearTimeout(handler);
  }, [memo, sessionId]);

  const fmt = (s: number) =>
    `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  return (
    <div className="h-[calc(100vh-64px)] w-full flex overflow-hidden font-sans">
      {/* ① LEFT: Profile Sidebar (기존 UI 완벽 유지!) */}
      <div className={`shrink-0 overflow-hidden transition-all duration-300 ease-in-out ${isProfileOpen ? 'w-[300px]' : 'w-0'}`}>
        <div className="w-[300px] h-full overflow-y-auto bg-white/70 backdrop-blur-2xl border-r border-white/50 shadow-[4px_0_24px_rgba(0,0,0,0.04)] flex flex-col gap-5 p-6">
          <div className="flex flex-col items-center gap-3 text-center pt-2">
            <img src={partner.imageUrl} alt="프로필" className="w-20 h-20 rounded-full border-4 border-white object-cover object-top shadow-md" />
            <div>
              <h2 className="text-xl font-extrabold text-zinc-900 tracking-tight">{partner.name}, {partner.age}</h2>
              <p className="text-sm text-zinc-500 mt-0.5">{partner.job}</p>
            </div>
          </div>
          <hr className="border-zinc-200" />
          <section className="flex flex-col gap-1.5">
            <h3 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">기본 정보</h3>
            {[
              { label: '닉네임', value: partner.nickname },
              { label: '생년월일', value: partner.birthday },
              { label: '신체 정보', value: partner.physical },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between py-1.5 border-b border-zinc-100">
                <span className="text-xs text-zinc-500">{label}</span>
                <span className="text-xs font-semibold text-zinc-800">{value}</span>
              </div>
            ))}
            <div className="flex justify-between py-1.5">
              <span className="text-xs text-zinc-500">MBTI</span>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-primary-50 text-primary-600">{partner.mbti}</span>
            </div>
          </section>
          <hr className="border-zinc-200" />
          <section className="flex flex-col gap-2">
            <h3 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">관심사</h3>
            <div className="flex flex-wrap gap-1.5">
              {partner.interests.map(i => (
                <span key={i} className="text-xs px-3 py-1 rounded-full bg-primary-50 border border-primary-100 text-primary-600 font-semibold">{i}</span>
              ))}
            </div>
          </section>
          <hr className="border-zinc-200" />
          <section className="flex-1 flex flex-col gap-2">
            <h3 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">자기소개</h3>
            <p className="text-xs text-zinc-600 leading-relaxed bg-zinc-50 rounded-xl p-3">{partner.intro}</p>
          </section>
        </div>
      </div>

      {/* ② RIGHT MAIN GROUP */}
      <div className="flex-1 flex overflow-hidden min-w-0">
        <div className={`flex-1 flex flex-col py-0 gap-2 min-w-0 overflow-hidden transition-all duration-300 ${isProfileOpen ? 'px-16' : 'px-32'}`}>

          {/* 🚀 상대방 비디오 (Subscriber) */}
          <div className="relative flex-1 overflow-hidden rounded-[20px] bg-gradient-to-br from-purple-900 via-purple-700 to-indigo-800 min-h-0">
            {subscriber ? (
              <OpenViduVideo streamManager={subscriber} />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center opacity-30 select-none">
                <span className="material-symbols-outlined text-[80px] text-white">person</span>
                <span className="text-white text-sm font-medium mt-2">상대방 연결 대기 중...</span>
              </div>
            )}
            <button
              onClick={() => setIsProfileOpen(p => !p)}
              title="프로필 보기"
              className={`absolute top-3 left-3 z-20 w-10 h-10 rounded-full border-2 overflow-hidden shadow-lg transition-all duration-200 active:scale-90 hover:scale-105 ${isProfileOpen ? 'border-primary-400 ring-2 ring-primary-300' : 'border-white/80'}`}
            >
              <img src={partner.imageUrl} alt="프로필" className="w-full h-full object-cover object-top" />
            </button>
            <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5 bg-black/60 backdrop-blur-sm px-2.5 py-1 rounded-full text-[11px] font-semibold text-white">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              상대방 비디오
            </div>
            <PillLabel>{partner.name}</PillLabel>
            
            {/* 신고하기 버튼 (우측 하단) */}
            <button
              onClick={() => {
                setReportReason('');
                setReportError('');
                setIsReportModalOpen(true);
              }}
              className="absolute bottom-3 right-3 z-20 flex items-center gap-1.5 bg-rose-500/90 hover:bg-rose-600 backdrop-blur-sm px-3.5 py-1.5 rounded-full text-xs font-semibold text-white transition-all shadow-md active:scale-95 cursor-pointer hover:scale-105"
            >
              <span className="material-symbols-outlined text-sm">report</span>
              신고하기
            </button>
          </div>

          {/* 🚀 내 비디오 (Publisher) */}
          <div className="relative flex-1 overflow-hidden rounded-[20px] bg-gradient-to-br from-slate-700 via-blue-900 to-slate-800 min-h-0">
            {publisher ? (
              <OpenViduVideo streamManager={publisher} />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center opacity-30 select-none">
                <span className="material-symbols-outlined text-[80px] text-white">videocam</span>
                <span className="text-white text-sm font-medium mt-2">내 카메라 켜는 중...</span>
              </div>
            )}
            <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5 bg-black/60 backdrop-blur-sm px-2.5 py-1 rounded-full text-[11px] font-semibold text-white">
              나
            </div>
            <PillLabel>내 비디오</PillLabel>
          </div>

        </div>

        {/* ②-B Right Panel (메모장 & 타이머 UI 완벽 유지!) */}
        <div className="w-[320px] shrink-0 flex flex-col gap-4 py-6 px-5 overflow-hidden bg-white/60 backdrop-blur-2xl border-l border-white/50">
          <div className="shrink-0 flex flex-col items-center gap-3">
            <span className="text-xs font-bold text-zinc-400 tracking-widest uppercase">남은 시간</span>
            <div className="flex items-center gap-3">
              <HeartHourglass />
              <span className="text-[48px] leading-none font-black text-zinc-800 tracking-tighter font-display-lg">
                {fmt(timeRemaining)}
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
            <div className="flex justify-end shrink-0">
              <span className="flex items-center gap-1.5 text-[11px] font-bold text-zinc-400">
                <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
                자동 저장됨
              </span>
            </div>
          </div>
        </div>
      </div>

      {onExit && (
        <button
          onClick={moveToVotingScreen}
          className="fixed bottom-3 left-3 z-[999] text-[10px] text-zinc-400 border border-dashed border-zinc-300 px-2 py-1 rounded-lg opacity-30 hover:opacity-100 transition-opacity"
        >
          🛠️ 종료
        </button>
      )}

      {/* ─── 신고하기 모달 (Report Modal) ────────── */}
      {isReportModalOpen && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-white/95 backdrop-blur-md rounded-2xl border border-white/50 shadow-2xl w-full max-w-md mx-4 overflow-hidden">
            {/* Header */}
            <div className="px-6 py-5 border-b border-zinc-100 flex justify-between items-center bg-zinc-50/50">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-rose-500 text-2xl">report</span>
                <h3 className="text-lg font-bold text-zinc-900">사용자 신고하기</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsReportModalOpen(false)}
                className="text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 p-1 rounded-full transition-all cursor-pointer"
              >
                <span className="material-symbols-outlined text-xl">close</span>
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleReportSubmit} className="p-6 flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">신고 상세 사유</label>
                <textarea
                  value={reportReason}
                  onChange={(e) => {
                    setReportReason(e.target.value);
                    if (e.target.value.trim()) {
                      setReportError('');
                    }
                  }}
                  maxLength={200}
                  placeholder="부적절한 발언이나 행동 등의 신고 사유를 상세히 입력해 주세요. 허위 신고 시 이용 제한 등의 불이익을 받을 수 있습니다."
                  className={`w-full h-32 bg-zinc-50 rounded-xl p-4 text-zinc-700 text-sm resize-none focus:outline-none focus:ring-2 border transition-all placeholder:text-zinc-400 ${
                    reportError ? 'border-rose-300 focus:ring-rose-200' : 'border-zinc-200 focus:ring-primary-200'
                  }`}
                />
                <div className="flex justify-between items-center mt-1">
                  <span className="text-xs text-rose-500 font-medium">{reportError}</span>
                  <span className="text-xs text-zinc-400 font-medium">
                    {reportReason.length} / 200자
                  </span>
                </div>
              </div>

              {/* Warning Notice */}
              <div className="bg-rose-50 border border-rose-100 rounded-xl p-3 flex gap-2.5">
                <span className="material-symbols-outlined text-rose-500 text-lg shrink-0">info</span>
                <p className="text-[11px] text-rose-700 font-medium leading-relaxed">
                  신고 미처리 시 방 나가기가 불가하며, 신고가 성공적으로 접수되면 화상 대화방에서 즉시 퇴장 처리되어 메인 화면으로 이동합니다.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2.5 mt-2">
                <button
                  type="button"
                  onClick={() => setIsReportModalOpen(false)}
                  disabled={isSubmittingReport}
                  className="flex-1 py-3 px-4 rounded-xl border border-zinc-200 text-zinc-700 font-semibold text-sm hover:bg-zinc-50 active:scale-98 transition-all disabled:opacity-50 cursor-pointer"
                >
                  취소
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingReport}
                  className="flex-[2] py-3 px-4 rounded-xl bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white font-semibold text-sm active:scale-98 transition-all shadow-md hover:shadow-rose-200 flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
                >
                  {isSubmittingReport ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      접수 중...
                    </>
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-base">gavel</span>
                      신고 접수 및 방 나가기
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
