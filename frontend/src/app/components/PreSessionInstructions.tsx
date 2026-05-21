import { Camera, Clock, AlertCircle, Pencil } from 'lucide-react';

const instructions = [
  {
    id: 1,
    icon: Camera,
    title: '카메라 & 마이크 체크',
    description: '카메라와 마이크가 정상적으로 작동하는지 미리 확인해주세요',
    bgColor: '#FFB3D9',
    borderColor: '#FF69B4',
    rotation: 'rotate-2',
  },
  {
    id: 2,
    icon: Clock,
    title: '입장 가능 시간',
    description: '소개팅 시작 10분 전부터 대기방에 입장할 수 있습니다',
    bgColor: '#FFE97F',
    borderColor: '#FFD93D',
    rotation: '-rotate-1',
  },
  {
    id: 3,
    icon: AlertCircle,
    title: '입장 제한',
    description: '시작 시간 이후에는 입장이 불가능합니다',
    bgColor: '#A8E6FF',
    borderColor: '#6EC1E4',
    rotation: 'rotate-1',
  },
  {
    id: 4,
    icon: Pencil,
    title: '사전 준비',
    description: '편안한 대화를 위해 간단한 메모를 준비해보세요',
    bgColor: '#D9B3FF',
    borderColor: '#B388EB',
    rotation: '-rotate-2',
  },
];

export function PreSessionInstructions() {
  return (
    <div className="w-full py-12">
      <div className="container mx-auto px-4">
        <div className="relative text-center mb-12">
          <h3 className="text-gray-800 font-korean-display text-4xl inline-block relative">
            <span className="relative z-10">소개팅 참여 전 꼭 확인해주세요</span>
            {/* Decorative underline */}
            <svg className="absolute -bottom-3 left-0 w-full h-4" viewBox="0 0 400 20" preserveAspectRatio="none">
              <path d="M5 12 Q100 8, 200 12 T395 12" stroke="#FFD93D" strokeWidth="5" fill="none" strokeLinecap="round"/>
            </svg>
          </h3>
          {/* Decorative stars */}
          <span className="absolute -top-2 -left-8 text-3xl animate-pulse">✨</span>
          <span className="absolute -top-2 -right-8 text-3xl animate-pulse" style={{ animationDelay: '0.5s' }}>💫</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
          {instructions.map((instruction) => {
            const Icon = instruction.icon;
            return (
              <div
                key={instruction.id}
                style={{ backgroundColor: instruction.bgColor, borderColor: instruction.borderColor }}
                className={`relative group rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 ${instruction.rotation} hover:rotate-0 border-4 overflow-visible`}
              >
                {/* Paper texture effect */}
                <div className="absolute inset-0 opacity-5 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iYSIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIj48cmVjdCB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIGZpbGw9Im5vbmUiLz48Y2lyY2xlIGN4PSIyIiBjeT0iMiIgcj0iMSIgZmlsbD0iIzAwMCIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNhKSIvPjwvc3ZnPg==')]"></div>

                {/* Corner fold effect */}
                <div className="absolute -top-1 -right-1 w-8 h-8 bg-white/30 transform rotate-45 origin-bottom-left"></div>

                <div className="relative z-10 bg-white/50 w-14 h-14 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 group-hover:rotate-12 transition-transform border-3 border-white">
                  <Icon className="w-7 h-7 text-gray-800" />
                </div>

                <h4 className="mb-3 text-gray-900 font-korean-heading text-xl relative z-10">
                  {instruction.title}
                </h4>

                <p className="text-gray-800 text-sm leading-relaxed font-korean-body relative z-10">
                  {instruction.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
