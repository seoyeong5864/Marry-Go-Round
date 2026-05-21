import * as Dialog from '@radix-ui/react-dialog';
import { AlertTriangle } from 'lucide-react';

interface CancelRegistrationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

export function CancelRegistrationModal({ open, onOpenChange, onConfirm }: CancelRegistrationModalProps) {
  const handleConfirm = () => {
    onConfirm();
    onOpenChange(false);
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm animate-in fade-in z-[9999]" />
        <Dialog.Content
          className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-3xl shadow-2xl p-8 w-[90vw] max-w-md animate-in fade-in zoom-in border-4 border-white/50 transform rotate-1 z-[9999]"
          style={{
            background: 'linear-gradient(135deg, #FFFBF5 0%, #FEF7ED 100%)',
            backgroundImage: `
              linear-gradient(135deg, #FFFBF5 0%, #FEF7ED 100%),
              url("data:image/svg+xml,%3Csvg width='100' height='100' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' /%3E%3CfeColorMatrix values='0 0 0 0 0.9 0 0 0 0 0.9 0 0 0 0 0.9 0 0 0 0.03 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")
            `,
            backgroundBlendMode: 'multiply',
          }}
        >
          {/* Decorative tape */}
          <div className="absolute -top-3 left-1/3 w-24 h-6 bg-white/30 backdrop-blur-sm border-y border-white/50 transform -rotate-6" />

          <div className="text-center">
            {/* Warning Icon */}
            <div className="inline-flex p-4 bg-gradient-to-br from-yellow-100 to-yellow-200 rounded-full mb-4 border-4 border-white shadow-lg">
              <AlertTriangle className="w-8 h-8 text-yellow-600" />
            </div>

            {/* Title */}
            <Dialog.Title className="text-gray-900 mb-4 font-korean-display text-2xl">
              등록을 취소하시겠습니까?
            </Dialog.Title>

            {/* Description */}
            <Dialog.Description className="text-gray-600 mb-6 font-korean-body leading-relaxed">
              소개팅 세션 참여 신청이 취소됩니다.
              <br />
              취소 후 다시 등록하실 수 있습니다.
            </Dialog.Description>

            {/* Warning Message */}
            <div className="mb-6 p-4 bg-yellow-50 border-3 border-yellow-200 rounded-2xl shadow-md">
              <p className="text-sm text-yellow-800 font-korean-body">
                ⚠️ 취소하면 현재 등록 정보가 삭제됩니다
              </p>
            </div>

            {/* Buttons */}
            <div className="flex gap-3">
              <Dialog.Close asChild>
                <button className="flex-1 py-3 bg-gradient-to-r from-[#FFB3D9] to-[#D9B3FF] text-[#C2185B] rounded-2xl hover:scale-105 hover:rotate-1 transition-all shadow-lg hover:shadow-xl border-3 border-white font-korean-heading">
                  계속 참여하기
                </button>
              </Dialog.Close>
              <button
                onClick={handleConfirm}
                className="flex-1 py-3 bg-gray-200 text-gray-700 rounded-2xl hover:bg-gray-300 hover:scale-105 transition-all shadow-md border-3 border-gray-300 font-korean-heading"
              >
                등록 취소
              </button>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
