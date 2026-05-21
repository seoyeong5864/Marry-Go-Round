import { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X, Flag, AlertTriangle } from 'lucide-react';

interface ReportModalProps {
  open: boolean;
  onClose: () => void;
  partnerName: string;
}

const reportCategories = [
  { id: 'strange_behavior', label: '이상한 행동' },
  { id: 'camera_off', label: '웹캠 끔' },
  { id: 'inappropriate_speech', label: '부적절한 발언' },
  { id: 'harassment', label: '성희롱/성추행' },
  { id: 'other', label: '기타' },
];

export function ReportModal({ open, onClose, partnerName }: ReportModalProps) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [details, setDetails] = useState('');
  const [showConfirmation, setShowConfirmation] = useState(false);

  const handleSubmit = () => {
    setShowConfirmation(true);
  };

  const handleConfirm = () => {
    console.log('Report submitted:', { category: selectedCategory, details });
    setShowConfirmation(false);
    setSelectedCategory(null);
    setDetails('');
    onClose();
  };

  const handleCancel = () => {
    setShowConfirmation(false);
  };

  if (showConfirmation) {
    return (
      <Dialog.Root open={open} onOpenChange={onClose}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[9999]" />
          <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-gray-800 rounded-3xl shadow-2xl p-8 w-[90vw] max-w-md z-[9999] border border-gray-700">
            <div className="text-center">
              <div className="inline-flex p-3 bg-yellow-500/20 rounded-full mb-4">
                <AlertTriangle className="w-8 h-8 text-yellow-400" />
              </div>
              <Dialog.Title className="text-white mb-4">신고 확인</Dialog.Title>
              <Dialog.Description className="text-gray-400 mb-6">
                {partnerName}님을 신고하시겠습니까?<br />
                신고 내용은 검토 후 적절한 조치가 취해집니다.
              </Dialog.Description>

              <div className="flex gap-3">
                <button
                  onClick={handleCancel}
                  className="flex-1 py-3 border border-gray-600 text-gray-300 rounded-xl hover:bg-gray-700 transition-colors"
                >
                  취소
                </button>
                <button
                  onClick={handleConfirm}
                  className="flex-1 py-3 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-colors"
                >
                  신고하기
                </button>
              </div>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    );
  }

  return (
    <Dialog.Root open={open} onOpenChange={onClose}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[9999]" />
        <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-gray-800 rounded-3xl shadow-2xl p-8 w-[90vw] max-w-md z-[9999] border border-gray-700">
          <Dialog.Close asChild>
            <button className="absolute top-6 right-6 p-2 text-gray-400 hover:text-gray-300 hover:bg-gray-700 rounded-full transition-colors">
              <X className="w-5 h-5" />
            </button>
          </Dialog.Close>

          <div className="mb-6">
            <div className="inline-flex p-3 bg-red-500/20 rounded-full mb-4">
              <Flag className="w-8 h-8 text-red-400" />
            </div>
            <Dialog.Title className="text-white mb-2">신고하기</Dialog.Title>
            <Dialog.Description className="text-gray-400">
              부적절한 행동을 신고해주세요
            </Dialog.Description>
          </div>

          <div className="space-y-4">
            {/* Categories */}
            <div>
              <label className="block text-gray-300 mb-2 text-sm">신고 사유</label>
              <div className="space-y-2">
                {reportCategories.map((category) => (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id)}
                    className={`w-full p-3 rounded-lg border transition-all text-left ${
                      selectedCategory === category.id
                        ? 'border-red-500 bg-red-500/20 text-red-300'
                        : 'border-gray-600 bg-gray-700 text-gray-300 hover:border-gray-500'
                    }`}
                  >
                    {category.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Details */}
            <div>
              <label className="block text-gray-300 mb-2 text-sm">상세 내용 (선택)</label>
              <textarea
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="신고 내용을 자세히 작성해주세요"
                className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none"
                rows={4}
              />
            </div>

            {/* Submit */}
            <button
              onClick={handleSubmit}
              disabled={!selectedCategory}
              className={`w-full py-3 rounded-xl transition-all ${
                selectedCategory
                  ? 'bg-red-500 text-white hover:bg-red-600'
                  : 'bg-gray-700 text-gray-500 cursor-not-allowed'
              }`}
            >
              신고 제출
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
