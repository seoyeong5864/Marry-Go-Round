import * as Dialog from '@radix-ui/react-dialog';
import { CheckCircle2, Sparkles } from 'lucide-react';

interface SignupSuccessModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onLogin: () => void;
}

export function SignupSuccessModal({ open, onOpenChange, onLogin }: SignupSuccessModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm animate-in fade-in z-[9999]" />
        <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-3xl shadow-2xl p-8 w-[90vw] max-w-md animate-in fade-in zoom-in duration-300 z-[9999] border-4 border-white/50 transform -rotate-1"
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

          {/* Decorative sticker */}
          <div className="absolute -top-6 -left-6 w-20 h-20 bg-gradient-to-br from-primary-300 to-purple-300 rounded-full border-4 border-white shadow-xl flex items-center justify-center text-3xl transform rotate-12">
            🎉
          </div>

          <div className="text-center">
            {/* Success Icon with Animation */}
            <div className="relative inline-flex mb-6">
              <div className="absolute inset-0 bg-gradient-to-r from-primary-400 to-purple-400 rounded-full blur-xl opacity-50 animate-pulse"></div>
              <div className="relative inline-flex p-4 bg-gradient-to-r from-primary-100 to-purple-100 rounded-full animate-in zoom-in duration-500 border-4 border-white shadow-lg">
                <CheckCircle2 className="w-16 h-16 text-primary-600 animate-in zoom-in duration-700 delay-150" />
              </div>
              <Sparkles className="absolute -top-2 -right-2 w-6 h-6 text-yellow-400 animate-bounce" />
            </div>

            {/* Title */}
            <Dialog.Title className="text-gray-900 mb-3 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-300 font-korean-display text-2xl">
              회원가입이 완료되었습니다 ✨
            </Dialog.Title>

            {/* Description */}
            <Dialog.Description className="text-gray-600 mb-8 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-500 font-korean-body">
              환영합니다! 🎉
              <br />
              이제 로그인 후 서비스를 이용하실 수 있습니다
            </Dialog.Description>

            {/* Buttons */}
            <div className="space-y-3 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-700">
              <button
                onClick={onLogin}
                className="w-full py-3 bg-gradient-to-r from-[#FFB3D9] to-[#D9B3FF] text-[#C2185B] rounded-2xl hover:scale-105 hover:rotate-1 transition-all transform shadow-lg hover:shadow-xl border-3 border-white font-korean-heading"
              >
                로그인하러 가기
              </button>
              <Dialog.Close asChild>
                <button className="w-full py-3 border-3 border-gray-200 text-gray-700 rounded-2xl hover:bg-gray-50 transition-all shadow-md font-korean-heading">
                  닫기
                </button>
              </Dialog.Close>
            </div>

            {/* Welcome Message */}
            <div className="mt-6 p-4 bg-gradient-to-r from-primary-50 to-purple-50 rounded-2xl border-3 border-primary-200 animate-in fade-in duration-500 delay-1000 shadow-md">
              <p className="font-korean-body text-sm text-gray-700">
                ✨ <span className="font-korean-heading">Marry Go Round</span>에서 특별한 인연을 만나보세요!
              </p>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
