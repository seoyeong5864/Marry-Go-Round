import { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Flag, Ban, X } from 'lucide-react';

interface ReportBlockModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userName: string;
}

export function ReportBlockModal({ open, onOpenChange, userName }: ReportBlockModalProps) {
  const [details, setDetails] = useState('');

  const handleClose = () => {
    setDetails('');
    onOpenChange(false);
  };

  const handleSubmit = () => {
    console.log('Action: report', 'Details:', details);
    handleClose();
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm animate-in fade-in z-[9999]" />
        <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-3xl shadow-2xl p-6 w-[90vw] max-w-md animate-in fade-in zoom-in z-[9999]">
          <Dialog.Close asChild>
            <button className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors">
              <X className="w-5 h-5" />
            </button>
          </Dialog.Close>

          <div>
            <Dialog.Title className="text-gray-900 mb-4 font-headline-md text-xl">
              {userName}님 신고하기
            </Dialog.Title>

            <div className="mb-6">
              <textarea
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="신고하시는 상세한 이유를 입력해주세요"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-200 resize-none font-body-md"
                rows={5}
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleClose}
                className="flex-1 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-label-md"
              >
                취소
              </button>
              <button
                onClick={handleSubmit}
                disabled={!details.trim()}
                className={`flex-1 py-3 rounded-xl transition-all font-label-md ${
                  details.trim()
                    ? 'bg-red-500 text-white hover:bg-red-600'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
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
