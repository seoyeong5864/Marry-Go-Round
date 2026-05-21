// Decorative elements for scrapbook-style UI

export function MaskingTape({ rotation = 0, className = '' }: { rotation?: number; className?: string }) {
  return (
    <div
      className={`absolute bg-white/40 backdrop-blur-sm border-y border-gray-300/50 shadow-sm ${className}`}
      style={{ transform: `rotate(${rotation}deg)` }}
    >
      <div className="w-full h-full bg-gradient-to-r from-transparent via-gray-200/20 to-transparent"></div>
    </div>
  );
}

export function StickerHeart({ className = '', color = '#FF69B4' }: { className?: string; color?: string }) {
  return (
    <div className={`absolute ${className}`}>
      <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
        <path
          d="M20 35C20 35 5 25 5 15C5 10 8 7 12 7C15 7 18 9 20 12C22 9 25 7 28 7C32 7 35 10 35 15C35 25 20 35 20 35Z"
          fill={color}
          stroke="#fff"
          strokeWidth="2"
        />
      </svg>
    </div>
  );
}

export function StickerStar({ className = '', color = '#FFD93D' }: { className?: string; color?: string }) {
  return (
    <div className={`absolute ${className}`}>
      <svg width="35" height="35" viewBox="0 0 35 35" fill="none">
        <path
          d="M17.5 2L21 12H31L23 18L26 28L17.5 22L9 28L12 18L4 12H14L17.5 2Z"
          fill={color}
          stroke="#fff"
          strokeWidth="2"
        />
      </svg>
    </div>
  );
}

export function Doodle({ className = '', type = 'arrow' }: { className?: string; type?: 'arrow' | 'circle' | 'underline' | 'squiggle' }) {
  const doodles = {
    arrow: (
      <svg width="80" height="40" viewBox="0 0 80 40" fill="none" className="opacity-70">
        <path d="M5 20 Q40 10, 70 20 M65 15 L70 20 L65 25" stroke="#FF69B4" strokeWidth="3" strokeLinecap="round" fill="none" />
      </svg>
    ),
    circle: (
      <svg width="60" height="60" viewBox="0 0 60 60" fill="none" className="opacity-60">
        <circle cx="30" cy="30" r="25" stroke="#6EC1E4" strokeWidth="3" strokeDasharray="5,3" fill="none" />
      </svg>
    ),
    underline: (
      <svg width="100" height="20" viewBox="0 0 100 20" fill="none" className="opacity-70">
        <path d="M5 15 Q25 10, 50 12 T95 15" stroke="#FFD93D" strokeWidth="4" strokeLinecap="round" fill="none" />
      </svg>
    ),
    squiggle: (
      <svg width="80" height="50" viewBox="0 0 80 50" fill="none" className="opacity-60">
        <path d="M5 25 Q15 15, 25 25 T45 25 T65 25 T75 25" stroke="#B388EB" strokeWidth="3" strokeLinecap="round" fill="none" />
      </svg>
    ),
  };

  return <div className={`absolute ${className}`}>{doodles[type]}</div>;
}

export function PaperClip({ className = '' }: { className?: string }) {
  return (
    <div className={`absolute ${className}`}>
      <svg width="30" height="50" viewBox="0 0 30 50" fill="none">
        <path
          d="M10 5 L10 35 Q10 42, 15 42 T20 35 L20 10"
          stroke="#9CA3AF"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />
      </svg>
    </div>
  );
}

export function FloatingElements() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {/* Floating hearts */}
      <div className="absolute top-20 right-[10%] animate-float" style={{ animationDelay: '0s' }}>
        <span className="text-4xl opacity-20">💕</span>
      </div>
      <div className="absolute top-40 left-[15%] animate-float" style={{ animationDelay: '2s' }}>
        <span className="text-3xl opacity-15">✨</span>
      </div>
      <div className="absolute top-60 right-[20%] animate-float" style={{ animationDelay: '4s' }}>
        <span className="text-2xl opacity-20">💫</span>
      </div>
      <div className="absolute bottom-40 left-[25%] animate-float" style={{ animationDelay: '1s' }}>
        <span className="text-3xl opacity-15">💗</span>
      </div>
      <div className="absolute bottom-20 right-[30%] animate-float" style={{ animationDelay: '3s' }}>
        <span className="text-4xl opacity-10">⭐</span>
      </div>
    </div>
  );
}
