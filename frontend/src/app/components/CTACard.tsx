import { useState } from 'react';
import { Heart, Users, Calendar } from 'lucide-react';
import { CancelModal } from './CancelModal';

interface CTACardProps {
  isJoined: boolean;
  onJoin: () => void;
  onCancel: () => void;
}

export function CTACard({ isJoined, onJoin, onCancel }: CTACardProps) {
  const [showCancelModal, setShowCancelModal] = useState(false);

  const handleCancelClick = () => {
    setShowCancelModal(true);
  };

  const handleConfirmCancel = () => {
    onCancel();
    setShowCancelModal(false);
  };

  return (
    <>
      <div className="w-full max-w-2xl mx-auto">
        <div className="bg-gradient-to-br from-primary-50 via-purple-50 to-cream-50 rounded-3xl shadow-lg p-8 md:p-12">
          <div className="text-center space-y-6">
            <div className="flex justify-center gap-4 mb-6">
              <div className="bg-white/80 p-4 rounded-full shadow-sm">
                <Heart className="w-8 h-8 text-primary-500" />
              </div>
              <div className="bg-white/80 p-4 rounded-full shadow-sm">
                <Users className="w-8 h-8 text-purple-500" />
              </div>
              <div className="bg-white/80 p-4 rounded-full shadow-sm">
                <Calendar className="w-8 h-8 text-primary-400" />
              </div>
            </div>

            <div>
              <h2 className="mb-2 text-gray-800">
                {isJoined ? '다음 회차 소개팅에 참여 중입니다' : '로테이션 소개팅에 참여하세요'}
              </h2>
              <p className="text-gray-600">
                {isJoined
                  ? '집계 전까지 참여를 취소할 수 있습니다'
                  : '새로운 인연을 만날 수 있는 특별한 기회!'}
              </p>
            </div>

            {isJoined && (
              <div className="inline-flex items-center gap-2 bg-primary-100 px-4 py-2 rounded-full">
                <span className="w-2 h-2 bg-primary-500 rounded-full animate-pulse"></span>
                <span className="text-primary-700">참여 중</span>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
              {!isJoined ? (
                <button
                  onClick={onJoin}
                  className="px-8 py-4 bg-gradient-to-r from-primary-500 to-purple-500 text-white rounded-full hover:from-primary-600 hover:to-purple-600 transition-all transform hover:scale-105 shadow-lg hover:shadow-xl"
                >
                  소개팅 참여하기
                </button>
              ) : (
                <>
                  <button
                    onClick={onJoin}
                    className="px-8 py-4 bg-gradient-to-r from-primary-500 to-purple-500 text-white rounded-full hover:from-primary-600 hover:to-purple-600 transition-all transform hover:scale-105 shadow-lg hover:shadow-xl opacity-50 cursor-not-allowed"
                    disabled
                  >
                    참여 완료
                  </button>
                  <button
                    onClick={handleCancelClick}
                    className="px-8 py-4 bg-white text-primary-600 border-2 border-primary-300 rounded-full hover:bg-primary-50 transition-all transform hover:scale-105 shadow-md hover:shadow-lg"
                  >
                    참여 취소하기
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <CancelModal
        open={showCancelModal}
        onOpenChange={setShowCancelModal}
        onConfirm={handleConfirmCancel}
      />
    </>
  );
}
