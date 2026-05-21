import * as Dialog from '@radix-ui/react-dialog';
import { Lock, Mail, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { login } from '../../api/auth';

interface LoginModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onLogin: () => void;
  onSignupClick?: () => void;
  onPasswordResetClick?: () => void;
}

export function LoginModal({ open, onOpenChange, onLogin, onSignupClick, onPasswordResetClick }: LoginModalProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string; submit?: string }>({});
  const [isLoading, setIsLoading] = useState(false);
  const emailInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open && emailInputRef.current) {
      setTimeout(() => emailInputRef.current?.focus(), 100);
    }
  }, [open]);

  const validateForm = () => {
    const newErrors: { email?: string; password?: string } = {};

    if (!email) {
      newErrors.email = '이메일을 입력해주세요.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = '올바른 이메일 형식이 아닙니다.';
    }

    if (!password) {
      newErrors.password = '비밀번호를 입력해주세요.';
    } else if (password.length < 6) {
      newErrors.password = '비밀번호는 최소 6자 이상이어야 합니다.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      setIsLoading(true);
      try {
        await login(email, password);
        onLogin();
        onOpenChange(false);
        setEmail('');
        setPassword('');
        setErrors({});
      } catch (error: any) {
        setErrors({ submit: error.message || '로그인에 실패했습니다.' });
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm animate-in fade-in z-[9999]" />
        <Dialog.Content
          className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-3xl shadow-2xl p-8 w-[90vw] max-w-md animate-in fade-in zoom-in duration-200 border-4 border-white/50 transform rotate-1 z-[9999]"
          style={{
            background: 'linear-gradient(135deg, #FFFBF5 0%, #FEF7ED 100%)',
            backgroundImage: `
              linear-gradient(135deg, #FFFBF5 0%, #FEF7ED 100%),
              url("data:image/svg+xml,%3Csvg width='100' height='100' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' /%3E%3CfeColorMatrix values='0 0 0 0 0.9 0 0 0 0 0.9 0 0 0 0 0.9 0 0 0 0.03 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")
            `,
            backgroundBlendMode: 'multiply',
          }}
        >
          <div className="absolute -top-3 left-1/4 w-24 h-6 bg-white/30 backdrop-blur-sm border-y border-white/50 transform -rotate-6" />

          <button
            onClick={() => onOpenChange(false)}
            className="absolute top-6 right-6 p-2 bg-white text-gray-700 hover:bg-primary-50 rounded-full transition-all shadow-md border-2 border-white hover:scale-110 hover:rotate-12"
            aria-label="로그인 창 닫기"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="mb-8">
            <Dialog.Title className="text-center mb-2 font-korean-display text-3xl relative inline-block w-full">
              <span className="bg-gradient-to-r from-primary-500 via-purple-500 to-primary-400 bg-clip-text text-transparent">
                로그인
              </span>
            </Dialog.Title>
            <Dialog.Description className="text-center text-gray-600 font-korean-body">
              Marry Go Round에 다시 오신 것을 환영합니다.
            </Dialog.Description>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-gray-700 mb-2 font-korean-heading">이메일</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  ref={emailInputRef}
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setErrors({ ...errors, email: undefined, submit: undefined });
                  }}
                  className={`w-full pl-11 pr-4 py-3 border-3 rounded-2xl focus:outline-none focus:ring-2 transition-all font-korean-body shadow-md ${
                    errors.email
                      ? 'border-red-300 focus:ring-red-200'
                      : 'border-gray-200 focus:ring-primary-200 focus:border-primary-400'
                  }`}
                  placeholder="email@example.com"
                />
              </div>
              {errors.email && <p className="mt-1.5 font-korean-body text-sm text-red-500">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-gray-700 mb-2 font-korean-heading">비밀번호</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setErrors({ ...errors, password: undefined, submit: undefined });
                  }}
                  className={`w-full pl-11 pr-4 py-3 border-3 rounded-2xl focus:outline-none focus:ring-2 transition-all font-korean-body shadow-md ${
                    errors.password
                      ? 'border-red-300 focus:ring-red-200'
                      : 'border-gray-200 focus:ring-primary-200 focus:border-primary-400'
                  }`}
                  placeholder="비밀번호를 입력해주세요"
                />
              </div>
              {errors.password && <p className="mt-1.5 font-korean-body text-sm text-red-500">{errors.password}</p>}
            </div>

            <div className="text-right">
              <button
                type="button"
                onClick={() => {
                  onOpenChange(false);
                  onPasswordResetClick?.();
                }}
                className="font-korean-body text-sm text-primary-600 hover:text-primary-700 transition-colors"
              >
                비밀번호 찾기
              </button>
            </div>

            {errors.submit && (
              <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-center font-korean-body text-sm text-red-500">
                {errors.submit}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-gradient-to-r from-[#FFB3D9] to-[#D9B3FF] text-[#C2185B] rounded-2xl hover:scale-105 hover:rotate-1 transition-all transform shadow-lg hover:shadow-xl border-3 border-white font-korean-heading disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? '로그인 중...' : '로그인'}
            </button>
          </form>

          <div className="mt-6 text-center font-korean-body text-sm text-gray-600">
            아직 계정이 없으신가요?{' '}
            <button
              type="button"
              onClick={() => {
                onOpenChange(false);
                onSignupClick?.();
              }}
              className="text-primary-600 hover:text-primary-700 transition-colors font-korean-heading"
            >
              회원가입
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
