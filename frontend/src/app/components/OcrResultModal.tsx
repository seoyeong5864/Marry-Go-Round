// 신분증 OCR 검증 결과를 모달로 표시하는 컴포넌트
import * as Dialog from '@radix-ui/react-dialog';
import { CheckCircle2, XCircle, AlertCircle } from 'lucide-react';

type OcrStatus = 'SUCCESS' | 'INFO_MISMATCH' | 'OCR_FAILED';

interface OcrResultModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  status: OcrStatus | null;
}

const statusConfig: Record<OcrStatus, { icon: React.ReactNode; title: string; color: string; message: string }> = {
  SUCCESS: {
    icon: <CheckCircle2 className="w-14 h-14 text-green-500" />,
    title: '신분증 인증 완료',
    color: 'text-green-600',
    message: '신분증 인증이 완료되었습니다.\n원본 이미지는 즉시 삭제됩니다.',
  },
  INFO_MISMATCH: {
    icon: <AlertCircle className="w-14 h-14 text-yellow-500" />,
    title: '정보 불일치',
    color: 'text-yellow-600',
    message: '입력하신 정보가 신분증과 일치하지 않습니다.\n다시 확인해 주세요.',
  },
  OCR_FAILED: {
    icon: <XCircle className="w-14 h-14 text-red-500" />,
    title: '인식 실패',
    color: 'text-red-600',
    message: '신분증 이미지 인식에 실패했습니다.\n이미지를 다시 촬영하여 업로드해 주세요.',
  },
};

export function OcrResultModal({ open, onOpenChange, status }: OcrResultModalProps) {
  if (!status) return null;

  const config = statusConfig[status];

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 animate-in fade-in z-[9999]" />
        <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-2xl shadow-2xl p-8 w-[90vw] max-w-sm animate-in fade-in zoom-in duration-300 z-[9999]">
          <div className="flex flex-col items-center text-center gap-4">
            {config.icon}
            <Dialog.Title className={`text-lg font-semibold ${config.color}`}>
              {config.title}
            </Dialog.Title>
            <Dialog.Description className="text-sm text-zinc-600 whitespace-pre-line">
              {config.message}
            </Dialog.Description>
            <Dialog.Close asChild>
              <button className="mt-2 w-full py-3 bg-primary-500 text-white rounded-xl hover:bg-primary-600 transition-colors font-medium">
                확인
              </button>
            </Dialog.Close>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
