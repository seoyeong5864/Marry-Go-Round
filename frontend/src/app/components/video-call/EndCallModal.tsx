import * as Dialog from '@radix-ui/react-dialog';
import { PhoneOff, ArrowRight } from 'lucide-react';

interface EndCallModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

export function EndCallModal({ open, onOpenChange, onConfirm }: EndCallModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[9999] animate-in fade-in" />
        <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-gray-800 rounded-3xl shadow-2xl p-8 w-[90vw] max-w-md z-[9999] border border-gray-700 animate-in fade-in zoom-in duration-200">
          <div className="text-center">
            <div className="inline-flex p-4 bg-red-500/20 rounded-full mb-4">
              <PhoneOff className="w-8 h-8 text-red-400" />
            </div>

            <Dialog.Title className="text-white mb-4">
              통화를 종료하시겠습니까?
            </Dialog.Title>

            <Dialog.Description className="text-gray-400 mb-6">
              소개팅이 종료됩니다.
              <br />
              투표 화면으로 이동하시겠습니까?
            </Dialog.Description>

            {/* Buttons */}
            <div className="flex gap-3">
              <Dialog.Close asChild>
                <button className="flex-1 py-3 border border-gray-600 text-gray-300 rounded-xl hover:bg-gray-700 transition-colors">
                  취소
                </button>
              </Dialog.Close>
              <button
                onClick={onConfirm}
                className="flex-1 py-3 bg-gradient-to-r from-primary-500 to-purple-500 text-white rounded-xl hover:from-primary-600 hover:to-purple-600 transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
              >
                <span>종료하고 이동</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
