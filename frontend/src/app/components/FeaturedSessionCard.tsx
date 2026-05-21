import { useState } from 'react';
import { Calendar, Clock } from 'lucide-react';
import { MaskingTape, StickerHeart, StickerStar, Doodle } from './ScrapbookDecorations';
import { CancelRegistrationModal } from './CancelRegistrationModal';

interface FeaturedSessionCardProps {
  isRegistered: boolean;
  onManage: () => void;
  onRegister: () => void;
}

export function FeaturedSessionCard({ isRegistered, onManage, onRegister }: FeaturedSessionCardProps) {
  const [showCancelModal, setShowCancelModal] = useState(false);

  const handleCancelClick = () => {
    setShowCancelModal(true);
  };

  const handleConfirmCancel = () => {
    onManage();
  };

  return (
    <>
    <div className="w-full max-w-4xl mx-auto mb-8">
      <div className="relative bg-white rounded-3xl shadow-xl p-8 border-4 border-gray-900/10 overflow-visible transform hover:rotate-0 rotate-[-0.5deg] transition-all">
        {/* Masking tape decorations */}
        <MaskingTape rotation={-5} className="top-4 left-8 w-32 h-8" />
        <MaskingTape rotation={3} className="bottom-6 right-12 w-40 h-8" />

        {/* Decorative sticky notes */}
        <div className="absolute -top-3 -right-3 w-24 h-24 bg-[#FFB3D9] rounded-lg transform rotate-12 shadow-lg border-2 border-[#FF69B4]/30 flex items-center justify-center text-3xl">
          💕
        </div>

        {/* Sticker decorations */}
        <StickerHeart className="top-2 left-2" color="#FF69B4" />
        <StickerStar className="bottom-2 right-4" color="#FFD93D" />

        {/* Doodle decorations */}
        <Doodle type="squiggle" className="top-1/2 left-4 -translate-y-1/2" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="flex-1 space-y-4">
            <div className="flex items-center gap-3">
              {isRegistered && (
                <div className="inline-flex items-center gap-2 bg-[#B388EB] text-white px-4 py-2 rounded-2xl shadow-md border-2 border-[#9370DB] font-korean-heading">
                  <span className="w-2 h-2 bg-white rounded-full animate-pulse"></span>
                  <span className="text-sm font-bold">등록 완료</span>
                </div>
              )}
              {!isRegistered && (
                <div className="inline-flex items-center gap-2 bg-[#FFD4A3] text-gray-700 px-4 py-2 rounded-2xl shadow-md border-2 border-[#FFB366] font-korean-heading">
                  <span className="text-sm font-bold">미등록</span>
                </div>
              )}
            </div>

            <div>
              <h2 className="text-gray-800 mb-2 font-korean-display text-3xl">
                다음 회차 소개팅 세션
              </h2>
              <p className="text-gray-600 font-korean-body text-lg">
                새로운 인연을 만날 수 있는 특별한 로테이션 소개팅에 참여하세요
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 text-gray-700">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-purple-500" />
                <span>2026년 5월 3일 (토)</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-primary-500" />
                <span>오후 7:00 - 9:00</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row md:flex-col gap-3 md:min-w-[180px]">
            {isRegistered ? (
              <button
                onClick={handleCancelClick}
                className="px-6 py-3 bg-[#FFB3D9] text-[#C2185B] border-3 border-[#FF69B4] rounded-2xl hover:bg-[#FF69B4] hover:text-white transition-all transform hover:scale-105 hover:rotate-1 shadow-lg font-korean-heading"
              >
                등록 취소
              </button>
            ) : (
              <button
                onClick={onRegister}
                className="px-6 py-3 bg-[#FF69B4] text-white border-3 border-[#FF1493] rounded-2xl hover:bg-[#FF1493] transition-all transform hover:scale-110 hover:rotate-2 shadow-xl font-korean-heading font-bold"
              >
                지금 등록하기
              </button>
            )}
          </div>
        </div>
      </div>
    </div>

    <CancelRegistrationModal
      open={showCancelModal}
      onOpenChange={setShowCancelModal}
      onConfirm={handleConfirmCancel}
    />
    </>
  );
}
