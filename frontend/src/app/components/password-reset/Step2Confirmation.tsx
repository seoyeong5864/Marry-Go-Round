import { MailCheck, ArrowRight } from 'lucide-react';

interface Step2ConfirmationProps {
  email: string;
  onNext: () => void;
  onBack: () => void;
}

export function Step2Confirmation({ email, onNext, onBack }: Step2ConfirmationProps) {
  return (
    <div>
      <div className="text-center mb-8">
        <div className="inline-flex p-4 bg-green-100 rounded-full mb-4">
          <MailCheck className="w-10 h-10 text-green-600" />
        </div>
        <h2 className="font-headline-lg text-on-surface font-semibold mb-2">이메일을 확인해주세요</h2>
        <p className="font-body-md text-zinc-500 mb-2">입력하신 이메일로 재설정 링크를 보냈습니다</p>
        <p className="font-label-md text-primary-600">{email}</p>
      </div>

      <div className="mb-6 bg-zinc-50 border border-zinc-100 rounded-xl p-4">
        <p className="font-body-md text-sm text-zinc-600 mb-2">📧 이메일을 받지 못하셨나요?</p>
        <ul className="text-xs text-zinc-500 space-y-1 ml-4 font-body-md">
          <li>• 스팸 메일함을 확인해주세요</li>
          <li>• 이메일 주소가 정확한지 확인해주세요</li>
          <li>• 몇 분 후 다시 시도해주세요</li>
        </ul>
      </div>

      <div className="space-y-3">
        <button
          onClick={onNext}
          className="w-full py-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-all active:scale-95 shadow-[0_4px_14px_rgba(219,39,119,0.3)] font-label-md flex items-center justify-center gap-2"
        >
          <span>링크를 받았어요</span>
          <ArrowRight className="w-4 h-4" />
        </button>
        <button
          onClick={onBack}
          className="w-full py-3 border border-zinc-200 text-zinc-600 rounded-xl hover:bg-zinc-50 transition-colors font-label-md"
        >
          다시 보내기
        </button>
      </div>
    </div>
  );
}
