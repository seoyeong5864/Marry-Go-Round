import { useState, useEffect } from 'react';

interface VideoCallInterfaceProps {
  onExit?: () => void;
}

// ─── Mock Data ───────────────────────────────────────────────
const partnerImage =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuAzibU0b9Gd_S0SwZ91c4whslhgzkjM4p2pPmUq-nXyWvz0cszPM3sSUup0KM4VkVBHldZ2tLcDCBs4765xkF7nW41MAlFD7nAsImyU-dfp2RJ1HX9PHwQnP676KdrHNSXAVafQXUFW6Rwi9vdPWhzSUzC8UKse-hgpWbjij3MGF85RyX6q9M5GbuHHMQC3bLZ8UevoxMT_iWl3VQm0FPjvUcamMiWmJndWr2GSPtJ3vVERhSTOZDPp29lRyuTNxYKBCWCvEAGYJ2s7';
const myImage =
  'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=1000&q=80';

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
export function VideoCallInterface({ onExit }: VideoCallInterfaceProps) {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [memo, setMemo] = useState('');
  const [timeRemaining, setTimeRemaining] = useState(9 * 60 + 59);

  useEffect(() => {
    const t = setInterval(() => setTimeRemaining(p => p <= 0 ? (clearInterval(t), 0) : p - 1), 1000);
    return () => clearInterval(t);
  }, []);

  const fmt = (s: number) =>
    `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  return (
    /**
     * ┌─────────────────────────────────────────────────────────────┐
     * │  ① Profile Sidebar  │  ② Main Group (flex-1)               │
     * │  (w-0 / w-[300px])  │  ②-A Videos (flex-1)  │ ②-B Panel   │
     * └─────────────────────────────────────────────────────────────┘
     */
    <div className="h-[calc(100vh-64px)] w-full flex overflow-hidden font-sans">

      {/* ① LEFT: Profile Sidebar — w-0 → w-[300px] */}
      <div className={`shrink-0 overflow-hidden transition-all duration-300 ease-in-out ${isProfileOpen ? 'w-[300px]' : 'w-0'}`}>
        <div className="w-[300px] h-full overflow-y-auto bg-white/70 backdrop-blur-2xl border-r border-white/50 shadow-[4px_0_24px_rgba(0,0,0,0.04)] flex flex-col gap-5 p-6">

          <div className="flex flex-col items-center gap-3 text-center pt-2">
            <img src={mockPartner.imageUrl} alt="프로필" className="w-20 h-20 rounded-full border-4 border-white object-cover object-top shadow-md" />
            <div>
              <h2 className="text-xl font-extrabold text-zinc-900 tracking-tight">{mockPartner.name}, {mockPartner.age}</h2>
              <p className="text-sm text-zinc-500 mt-0.5">{mockPartner.job}</p>
            </div>
          </div>

          <hr className="border-zinc-200" />

          <section className="flex flex-col gap-1.5">
            <h3 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">기본 정보</h3>
            {[
              { label: '닉네임', value: mockPartner.nickname },
              { label: '생년월일', value: mockPartner.birthday },
              { label: '신체 정보', value: mockPartner.physical },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between py-1.5 border-b border-zinc-100">
                <span className="text-xs text-zinc-500">{label}</span>
                <span className="text-xs font-semibold text-zinc-800">{value}</span>
              </div>
            ))}
            <div className="flex justify-between py-1.5">
              <span className="text-xs text-zinc-500">MBTI</span>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-primary-50 text-primary-600">{mockPartner.mbti}</span>
            </div>
          </section>

          <hr className="border-zinc-200" />

          <section className="flex flex-col gap-2">
            <h3 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">관심사</h3>
            <div className="flex flex-wrap gap-1.5">
              {mockPartner.interests.map(i => (
                <span key={i} className="text-xs px-3 py-1 rounded-full bg-primary-50 border border-primary-100 text-primary-600 font-semibold">{i}</span>
              ))}
            </div>
          </section>

          <hr className="border-zinc-200" />

          <section className="flex-1 flex flex-col gap-2">
            <h3 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">자기소개</h3>
            <p className="text-xs text-zinc-600 leading-relaxed bg-zinc-50 rounded-xl p-3">{mockPartner.intro}</p>
          </section>

        </div>
      </div>

      {/* ② RIGHT MAIN GROUP: Videos + Panel as one flex-1 unit */}
      <div className="flex-1 flex overflow-hidden min-w-0">

        {/* ②-A Video Area: px shrinks when profile open to compensate narrower space */}
        <div className={`flex-1 flex flex-col py-0 gap-2 min-w-0 overflow-hidden transition-all duration-300 ${isProfileOpen ? 'px-16' : 'px-32'}`}>

          {/* Partner Video — flex-1, fills top half exactly */}
          <div className="relative flex-1 overflow-hidden rounded-[20px] bg-gradient-to-br from-purple-900 via-purple-700 to-indigo-800 min-h-0">
            {/* Placeholder — real video stream goes here */}
            <div className="absolute inset-0 flex flex-col items-center justify-center opacity-30 select-none">
              <span className="material-symbols-outlined text-[80px] text-white">person</span>
              <span className="text-white text-sm font-medium mt-2">상대방 비디오</span>
            </div>

            {/* Profile avatar — top-left, clickable */}
            <button
              onClick={() => setIsProfileOpen(p => !p)}
              title="프로필 보기"
              className={`absolute top-3 left-3 z-20 w-10 h-10 rounded-full border-2 overflow-hidden shadow-lg transition-all duration-200 active:scale-90 hover:scale-105 ${isProfileOpen ? 'border-primary-400 ring-2 ring-primary-300' : 'border-white/80'}`}
            >
              <img src={mockPartner.imageUrl} alt="프로필" className="w-full h-full object-cover object-top" />
            </button>

            {/* Top-right badge */}
            <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5 bg-black/60 backdrop-blur-sm px-2.5 py-1 rounded-full text-[11px] font-semibold text-white">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              상대방 비디오
            </div>

            {/* Bottom-left label */}
            <PillLabel>{mockPartner.name}</PillLabel>
          </div>

          {/* My Video — flex-1, fills bottom half exactly */}
          <div className="relative flex-1 overflow-hidden rounded-[20px] bg-gradient-to-br from-slate-700 via-blue-900 to-slate-800 min-h-0">
            {/* Placeholder — real video stream goes here */}
            <div className="absolute inset-0 flex flex-col items-center justify-center opacity-30 select-none">
              <span className="material-symbols-outlined text-[80px] text-white">person</span>
              <span className="text-white text-sm font-medium mt-2">내 비디오</span>
            </div>

            {/* Top-right badge */}
            <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5 bg-black/60 backdrop-blur-sm px-2.5 py-1 rounded-full text-[11px] font-semibold text-white">
              나
            </div>

            {/* Bottom-left label — same position as partner */}
            <PillLabel>내 비디오</PillLabel>
          </div>

        </div>

        {/* ②-B Right Panel: fixed w-[320px], py-6 px-5 */}
        <div className="w-[320px] shrink-0 flex flex-col gap-4 py-6 px-5 overflow-hidden bg-white/60 backdrop-blur-2xl border-l border-white/50">

          {/* Timer */}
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

      </div>

      {/* DEV-ONLY ghost button — fixed, zero layout impact */}
      {onExit && (
        <button
          onClick={onExit}
          className="fixed bottom-3 left-3 z-[999] text-[10px] text-zinc-400 border border-dashed border-zinc-300 px-2 py-1 rounded-lg opacity-30 hover:opacity-100 transition-opacity"
        >
          🛠️ 종료
        </button>
      )}

    </div>
  );
}
