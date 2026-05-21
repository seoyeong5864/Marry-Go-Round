import * as Dialog from '@radix-ui/react-dialog';
import { Heart, AlertTriangle } from 'lucide-react';

interface VoteConfirmationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedCount: number;
  onConfirm: () => void;
}

export function VoteConfirmationModal({ open, onOpenChange, selectedCount, onConfirm }: VoteConfirmationModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/40 backdrop-blur-sm animate-in fade-in z-[9999]" />
        <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-2xl shadow-2xl p-8 w-[90vw] max-w-md animate-in fade-in zoom-in border border-zinc-100 z-[9999]">
          <div className="text-center">
            <div className="inline-flex p-4 bg-primary-100 rounded-full mb-4">
              <Heart className="w-8 h-8 text-primary-600" />
            </div>

            <Dialog.Title className="font-headline-md text-on-surface text-xl font-semibold mb-3">
              투표를 완료하시겠습니까?
            </Dialog.Title>

            <Dialog.Description className="font-body-md text-zinc-500 mb-6">
              {selectedCount}명을 선택하셨습니다.<br />
              투표 완료 후에는 수정할 수 없습니다.
            </Dialog.Description>

            {/* Warning */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6 text-left">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-yellow-600 flex-shrink-0 mt-0.5" />
                <p className="font-body-md text-sm leading-6 text-yellow-800">
                  <span className="block whitespace-nowrap">투표 후 상호 매칭되면 1:1 채팅이 열립니다.</span>
                  <span className="block whitespace-nowrap">매칭되지 않으면 결과가 공개되지 않습니다.</span>
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <Dialog.Close asChild>
                <button className="flex-1 py-3 border border-zinc-200 text-zinc-600 rounded-xl hover:bg-zinc-50 transition-colors font-label-md text-sm">
                  다시 확인
                </button>
              </Dialog.Close>
              <button
                onClick={onConfirm}
                className="flex-1 py-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-all shadow-[0_4px_14px_rgba(219,39,119,0.3)] active:scale-95 font-label-md text-sm"
              >
                투표 완료
              </button>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
