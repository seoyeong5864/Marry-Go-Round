import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';

interface VideoWaitingRoomProps {
  onClose?: () => void;
  onEnter?: () => void;
}

export function VideoWaitingRoom({ onClose }: VideoWaitingRoomProps) {
  const navigate = useNavigate();
  const [memo, setMemo] = useState('');
  const [timeLeft, setTimeLeft] = useState('00:59');

  useEffect(() => {
    let seconds = 59;
    const interval = setInterval(() => {
      seconds--;
      if (seconds <= 0) {
        setTimeLeft('00:00');
        clearInterval(interval);
        setTimeout(() => navigate('/video-call'), 1000);
      } else {
        setTimeLeft(`00:${seconds.toString().padStart(2, '0')}`);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [navigate]);

  return (
    /**
     * ┌────────────────────────────────────────────────────────┐
     * │   Camera Preview (flex-1, px-8 py-6)  │  Panel w-320  │
     * └────────────────────────────────────────────────────────┘
     */
    <div className="h-[calc(100vh-64px)] w-full flex overflow-hidden font-sans" onClick={onClose ? undefined : undefined}>

      {/* Camera Preview Area: flex-1, px-8 py-6 */}
      <div className="flex-1 flex flex-col px-8 py-6 min-w-0 overflow-hidden">
        <div className="flex-1 relative overflow-hidden rounded-[20px] bg-gradient-to-br from-zinc-100 to-zinc-200 flex items-center justify-center min-h-0 border border-white/60 shadow-sm">
          {/* Placeholder */}
          <div className="flex flex-col items-center gap-4 opacity-40 z-10 select-none">
            <span className="material-symbols-outlined text-[90px] text-zinc-500">person</span>
            <span className="text-sm text-zinc-500 font-medium">카메라 화면 미리보기</span>
          </div>
        </div>
      </div>

      {/* Right Panel: fixed w-[320px] — Design unified with VideoCallInterface */}
      <div className="w-[320px] shrink-0 flex flex-col gap-4 py-6 px-5 overflow-hidden bg-white/60 backdrop-blur-2xl border-l border-white/50">

        {/* Timer — horizontal layout matching VideoCallInterface */}
        <div className="shrink-0 flex flex-col items-center gap-3">
          <span className="text-xs font-bold text-zinc-400 tracking-widest uppercase">다음 매칭까지</span>
          <div className="flex items-center gap-3">
            {/* Heart Hourglass SVG — Design unified */}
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
                  fill="url(#hgWR)"
                />
                <defs>
                  <linearGradient id="hgWR" x1="22" y1="43" x2="50" y2="68" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#f472b6" /><stop offset="1" stopColor="#fb7185" />
                  </linearGradient>
                </defs>
                <style>{`@keyframes fall{0%{transform:translateY(-12px);opacity:0}20%{opacity:1}80%{opacity:1}100%{transform:translateY(22px);opacity:0}}`}</style>
              </svg>
            </div>
            <span className="text-[48px] leading-none font-black text-zinc-800 tracking-tighter font-display-lg">
              {timeLeft}
            </span>
          </div>
        </div>

        <hr className="border-zinc-200 shrink-0" />

        {/* Memo */}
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

      {/* DEV-ONLY ghost button — fixed, zero layout impact */}
      <button
        onClick={() => navigate('/video-call')}
        className="fixed bottom-3 right-3 z-50 text-[10px] text-zinc-400 border border-dashed border-zinc-300 px-2 py-1 rounded-lg opacity-30 hover:opacity-100 transition-opacity"
      >
        🛠️ [임시] 입장
      </button>

    </div>
  );
}
