import { MaskingTape, StickerHeart, PaperClip } from './ScrapbookDecorations';

interface ScrapbookProfileCardProps {
  name: string;
  age: number;
  bio?: string;
  photo?: string;
  badges?: string[];
  rotation?: number;
  stickerColor?: string;
}

export function ScrapbookProfileCard({
  name,
  age,
  bio,
  photo,
  badges = [],
  rotation = 0,
  stickerColor = '#FFB3D9',
}: ScrapbookProfileCardProps) {
  const colors = ['#FFB3D9', '#FFE97F', '#A8E6FF', '#D9B3FF', '#B8F3CD'];
  const randomColor = colors[Math.floor(Math.random() * colors.length)];

  return (
    <div
      className="relative bg-white rounded-2xl p-6 shadow-xl border-4 border-gray-900/10 transform hover:scale-105 transition-all overflow-visible group"
      style={{ transform: `rotate(${rotation}deg)`, transformOrigin: 'center' }}
    >
      {/* Paper clip decoration */}
      <PaperClip className="-top-8 right-8" />

      {/* Masking tape */}
      <MaskingTape rotation={-8} className="-top-4 left-1/4 w-32 h-6" />

      {/* Profile photo placeholder */}
      <div className="relative mb-4">
        <div
          className="w-full aspect-square rounded-xl overflow-hidden border-4 border-white shadow-lg"
          style={{ backgroundColor: randomColor }}
        >
          {photo ? (
            <img src={photo} alt={name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="text-6xl font-korean-display text-white/80">{name[0]}</span>
            </div>
          )}
        </div>

        {/* Corner decorative sticker */}
        <div className="absolute -bottom-3 -right-3 w-16 h-16 bg-[#FFE97F] rounded-full border-3 border-white shadow-lg flex items-center justify-center font-korean-heading text-sm transform rotate-12">
          {age}세
        </div>
      </div>

      {/* Name with decorative typography */}
      <div className="mb-3 relative">
        <h3 className="font-korean-display text-2xl text-gray-900 text-center">
          {name}
        </h3>
        {/* Decorative underline */}
        <svg className="absolute -bottom-1 left-0 w-full h-2" viewBox="0 0 100 10" preserveAspectRatio="none">
          <path d="M5 5 Q50 2, 95 5" stroke="#FF69B4" strokeWidth="2" fill="none" strokeLinecap="round"/>
        </svg>
      </div>

      {/* Bio */}
      {bio && (
        <p className="font-korean-body text-sm text-gray-700 text-center mb-4 leading-relaxed">
          {bio}
        </p>
      )}

      {/* Badges */}
      {badges.length > 0 && (
        <div className="flex flex-wrap gap-2 justify-center">
          {badges.map((badge, index) => (
            <span
              key={index}
              className="px-3 py-1 rounded-full text-xs font-korean-body border-2 transform hover:rotate-3 transition-transform"
              style={{
                backgroundColor: colors[index % colors.length],
                borderColor: colors[(index + 1) % colors.length],
              }}
            >
              {badge}
            </span>
          ))}
        </div>
      )}

      {/* Decorative heart sticker */}
      <StickerHeart className="absolute -top-2 -left-2 opacity-0 group-hover:opacity-100 transition-opacity" color="#FF69B4" />
    </div>
  );
}
