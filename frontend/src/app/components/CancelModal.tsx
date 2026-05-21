import * as Dialog from '@radix-ui/react-dialog';
import { AlertTriangle, X } from 'lucide-react';

interface CancelModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

export function CancelModal({ open, onOpenChange, onConfirm }: CancelModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm animate-in fade-in z-[9999]" />
        <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-3xl shadow-2xl p-6 w-[90vw] max-w-md animate-in fade-in zoom-in border-4 border-white/50 transform rotate-1 z-[9999]"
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

          <div className="flex flex-col items-center text-center space-y-4">
            <div className="bg-gradient-to-br from-primary-100 to-primary-200 p-4 rounded-full border-4 border-white shadow-lg">
              <AlertTriangle className="w-8 h-8 text-primary-600" />
            </div>

            <Dialog.Title className="text-gray-800 font-korean-display text-2xl">
              참여 취소 확인
            </Dialog.Title>

            <Dialog.Description className="text-gray-600 font-korean-body">
              집계 전까지 취소할 수 있습니다.<br />
              정말 취소하시겠습니까?
            </Dialog.Description>

            <div className="flex gap-3 w-full mt-6">
              <Dialog.Close asChild>
                <button className="flex-1 px-4 py-3 bg-white border-3 border-gray-200 text-gray-700 rounded-2xl hover:bg-gray-50 transition-all shadow-md font-korean-heading">
                  돌아가기
                </button>
              </Dialog.Close>
              <button
                onClick={onConfirm}
                className="flex-1 px-4 py-3 bg-gradient-to-r from-[#FFB3D9] to-[#D9B3FF] text-[#C2185B] rounded-2xl hover:scale-105 hover:rotate-1 transition-all transform shadow-lg hover:shadow-xl border-3 border-white font-korean-heading"
              >
                취소하기
              </button>
            </div>
          </div>

          <Dialog.Close asChild>
            <button className="absolute top-4 right-4 p-2 bg-white text-gray-700 hover:bg-primary-50 rounded-full transition-all shadow-md border-2 border-white hover:scale-110 hover:rotate-12">
              <X className="w-5 h-5" />
            </button>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
