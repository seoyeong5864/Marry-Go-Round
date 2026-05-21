import { CheckCircle2, ArrowRight } from 'lucide-react';

interface Step4SuccessProps {
  onLogin: () => void;
}

export function Step4Success({ onLogin }: Step4SuccessProps) {
  return (
    <div className="text-center">
      <div className="relative inline-flex mb-6">
        <div className="absolute inset-0 bg-green-400 rounded-full blur-xl opacity-30 animate-pulse" />
        <div className="relative inline-flex p-4 bg-green-100 rounded-full animate-in zoom-in duration-500">
          <CheckCircle2 className="w-14 h-14 text-green-600 animate-in zoom-in duration-700 delay-150" />
        </div>
      </div>

      <h2 className="font-headline-lg text-on-surface font-semibold mb-3 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-300">
        비밀번호가 변경되었습니다
      </h2>
      <p className="font-body-md text-zinc-500 mb-8 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-500">
        새 비밀번호로 로그인해주세요
      </p>

      <button
        onClick={onLogin}
        className="w-full py-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-all active:scale-95 shadow-[0_4px_14px_rgba(219,39,119,0.3)] font-label-md flex items-center justify-center gap-2 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-700"
      >
        <span>로그인하기</span>
        <ArrowRight className="w-4 h-4" />
      </button>

      <div className="mt-5 p-4 bg-zinc-50 border border-zinc-100 rounded-xl animate-in fade-in duration-500 delay-1000">
        <p className="text-sm text-zinc-600 font-body-md">
          ✅ 보안을 위해 정기적으로 비밀번호를 변경하는 것을 권장합니다
        </p>
      </div>
    </div>
  );
}
