import * as Dialog from '@radix-ui/react-dialog';
import { AlertTriangle } from 'lucide-react';

interface ExitChatModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

export function ExitChatModal({ open, onOpenChange, onConfirm }: ExitChatModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm animate-in fade-in z-[9999]" />
        <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-3xl shadow-2xl p-8 w-[90vw] max-w-md animate-in fade-in zoom-in z-[9999] border-4 border-white/50 transform -rotate-1"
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
          <div className="absolute -top-3 right-1/4 w-24 h-6 bg-white/30 backdrop-blur-sm border-y border-white/50 transform rotate-6" />

          <div className="text-center">
            <div className="inline-flex p-3 bg-gradient-to-br from-yellow-100 to-yellow-200 rounded-full mb-4 border-4 border-white shadow-lg">
              <AlertTriangle className="w-8 h-8 text-yellow-600" />
            </div>

            <Dialog.Title className="text-gray-900 mb-3 font-korean-display text-2xl">
              채팅을 나가시겠습니까?
            </Dialog.Title>

            <Dialog.Description className="text-gray-600 mb-6 font-korean-body">
              채팅 목록 화면으로 돌아갑니다.
            </Dialog.Description>

            <div className="flex gap-3">
              <Dialog.Close asChild>
                <button className="flex-1 py-3 border-3 border-gray-200 text-gray-700 rounded-2xl hover:bg-gray-50 transition-all shadow-md font-korean-heading">
                  취소
                </button>
              </Dialog.Close>
              <button
                onClick={onConfirm}
                className="flex-1 py-3 bg-gray-800 text-white rounded-2xl hover:bg-gray-900 hover:scale-105 transition-all shadow-lg border-3 border-white font-korean-heading"
              >
                나가기
              </button>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
