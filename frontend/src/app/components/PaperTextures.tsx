import { ReactNode } from 'react';

interface PaperCardProps {
  children: ReactNode;
  rotation?: number;
  shadow?: 'light' | 'medium' | 'heavy';
  texture?: 'white' | 'cream' | 'yellow';
  className?: string;
  torn?: boolean;
}

export function PaperCard({
  children,
  rotation = 0,
  shadow = 'medium',
  texture = 'white',
  className = '',
  torn = false,
}: PaperCardProps) {
  const shadowStyles = {
    light: 'shadow-md',
    medium: 'shadow-lg',
    heavy: 'shadow-2xl',
  };

  const textureColors = {
    white: 'linear-gradient(135deg, #FFFBF5 0%, #FEF7ED 100%)',
    cream: 'linear-gradient(135deg, #FEF7ED 0%, #FDEFD5 100%)',
    yellow: 'linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 100%)',
  };

  return (
    <div
      className={`relative ${shadowStyles[shadow]} ${className}`}
      style={{
        transform: `rotate(${rotation}deg)`,
        background: textureColors[texture],
        backgroundImage: `
          ${textureColors[texture]},
          url("data:image/svg+xml,%3Csvg width='100' height='100' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' /%3E%3CfeColorMatrix values='0 0 0 0 0.9 0 0 0 0 0.9 0 0 0 0 0.9 0 0 0 0.03 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")
        `,
        backgroundBlendMode: 'multiply',
      }}
    >
      {children}
    </div>
  );
}

interface TapeStripProps {
  type?: 'washi' | 'frosted' | 'masking';
  rotation?: number;
  className?: string;
}

export function TapeStrip({ type = 'washi', rotation = 0, className = '' }: TapeStripProps) {
  const tapeStyles = {
    washi: 'bg-gradient-to-r from-primary-200/40 via-purple-200/40 to-primary-200/40 border-y border-primary-300/30',
    frosted: 'bg-white/30 backdrop-blur-sm border-y border-white/50',
    masking: 'bg-yellow-100/50 border-y border-yellow-200/40',
  };

  return (
    <div
      className={`absolute ${tapeStyles[type]} ${className}`}
      style={{
        transform: `rotate(${rotation}deg)`,
      }}
    />
  );
}

interface BulletinPinProps {
  className?: string;
  color?: string;
}

export function BulletinPin({ className = '', color = '#DC2626' }: BulletinPinProps) {
  return (
    <div className={`absolute ${className}`}>
      <div className="relative w-4 h-4">
        {/* Pin head */}
        <div
          className="absolute inset-0 rounded-full shadow-lg"
          style={{
            background: `radial-gradient(circle at 30% 30%, ${color}dd, ${color})`,
          }}
        />
        {/* Highlight */}
        <div
          className="absolute top-1 left-1 w-1.5 h-1.5 rounded-full bg-white/40"
          style={{ filter: 'blur(0.5px)' }}
        />
        {/* Shadow */}
        <div
          className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-3 h-1 rounded-full bg-black/20"
          style={{ filter: 'blur(2px)' }}
        />
      </div>
    </div>
  );
}

interface GlossyStickerProps {
  children: ReactNode;
  color?: string;
  className?: string;
}

export function GlossySticker({ children, color = '#FFB3D9', className = '' }: GlossyStickerProps) {
  return (
    <div
      className={`relative rounded-full border-4 border-white shadow-xl flex items-center justify-center ${className}`}
      style={{
        background: `linear-gradient(135deg, ${color}dd 0%, ${color} 100%)`,
      }}
    >
      {/* Glossy highlight */}
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background: 'linear-gradient(135deg, rgba(255,255,255,0.6) 0%, transparent 50%)',
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

interface StarburstProps {
  className?: string;
  color?: string;
}

export function Starburst({ className = '', color = '#FFD93D' }: StarburstProps) {
  return (
    <div className={`absolute ${className}`}>
      <svg width="60" height="60" viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M30 0L32.5 27.5L60 30L32.5 32.5L30 60L27.5 32.5L0 30L27.5 27.5L30 0Z"
          fill={color}
          opacity="0.9"
        />
        <path
          d="M30 10L31.5 28.5L50 30L31.5 31.5L30 50L28.5 31.5L10 30L28.5 28.5L30 10Z"
          fill="white"
          opacity="0.3"
        />
      </svg>
    </div>
  );
}
