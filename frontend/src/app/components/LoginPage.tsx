import { useEffect, useRef, useState } from 'react';
import { login } from '../../api/auth';

interface LoginPageProps {
  onLogin: () => void;
  onSignupClick: () => void;
  onPasswordResetClick: () => void;
  onBack: () => void;
}

export function LoginPage({ onLogin, onSignupClick, onPasswordResetClick, onBack }: LoginPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string; submit?: string }>({});
  const [isLoading, setIsLoading] = useState(false);
  const emailInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setTimeout(() => emailInputRef.current?.focus(), 100);
  }, []);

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
        setEmail('');
        setPassword('');
        setErrors({});
      } catch (err: any) {
        setErrors({ ...errors, submit: err.message || '로그인에 실패했습니다.' });
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <div className="bg-background text-on-background font-body-md min-h-screen flex flex-col">
      <header className="bg-white fixed top-0 w-full z-50 border-b border-zinc-100 shadow-sm flex justify-between items-center px-6 h-16 mx-auto">
        <div className="flex items-center gap-2 cursor-pointer" onClick={onBack}>
          <img src="/logo.png" alt="Marry Go Round 로고" className="h-8 w-auto object-contain" />
          <span className="text-xl font-bold tracking-tight text-primary-600 font-display-lg hidden md:block">Marry Go Round</span>
        </div>
        <nav className="hidden md:flex gap-6 items-center">
          <button onClick={onSignupClick} className="font-headline-md text-sm font-medium text-zinc-500 hover:text-primary-600 transition-colors active:opacity-80">
            회원가입
          </button>
        </nav>
      </header>

      <main className="flex-grow flex flex-col lg:flex-row pt-16 min-h-[calc(100vh-80px)]">
        <div className="hidden lg:flex lg:w-5/12 bg-primary-600 relative overflow-hidden flex-col p-12 justify-center text-white">
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_bottom_left,_var(--tw-gradient-stops))] from-white to-transparent" />
          <div className="relative z-10 space-y-6 max-w-lg">
            <h1 className="font-display-lg text-[52px] leading-[62px] xl:text-display-lg xl:leading-[72px] break-keep">
              <span className="block whitespace-nowrap">다시 만나서</span>
              <span className="block whitespace-nowrap">반가워요.</span>
            </h1>
            <p className="font-body-lg text-body-lg leading-8 text-primary-100 break-keep">
              <span className="block whitespace-nowrap">로그인하고 나에게 맞는</span>
              <span className="block whitespace-nowrap">소개팅 세션과 이어진 대화를 확인해보세요.</span>
            </p>
          </div>
        </div>

        <div className="w-full lg:w-7/12 flex flex-col justify-center bg-surface-container-lowest">
          <div className="w-full max-w-md mx-auto p-8 sm:p-12">
            <div className="mb-10 text-center lg:text-left">
              <h2 className="font-headline-lg text-headline-lg text-on-surface">로그인</h2>
              <p className="mt-2 font-body-md text-body-md text-on-surface-variant">
                계정에 등록한 이메일과 비밀번호를 입력해주세요.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block font-label-md text-label-md text-on-surface mb-2" htmlFor="email">이메일</label>
                <input
                  ref={emailInputRef}
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setErrors({ ...errors, email: undefined });
                  }}
                  className={`block w-full px-4 py-3 rounded-lg border bg-surface-bright text-on-surface focus:ring-2 focus:outline-none transition-colors font-body-md text-body-md ${
                    errors.email ? 'border-red-300 focus:border-red-500 focus:ring-red-200' : 'border-zinc-300 focus:border-primary-500 focus:ring-primary-200'
                  }`}
                  placeholder="you@example.com"
                />
                {errors.email && <p className="mt-1 text-sm text-red-500 font-body-md">{errors.email}</p>}
              </div>

              <div>
                <label className="block font-label-md text-label-md text-on-surface mb-2" htmlFor="password">비밀번호</label>
                <input
                  type="password"
                  id="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setErrors({ ...errors, password: undefined });
                  }}
                  className={`block w-full px-4 py-3 rounded-lg border bg-surface-bright text-on-surface focus:ring-2 focus:outline-none transition-colors font-body-md text-body-md ${
                    errors.password ? 'border-red-300 focus:border-red-500 focus:ring-red-200' : 'border-zinc-300 focus:border-primary-500 focus:ring-primary-200'
                  }`}
                  placeholder="비밀번호를 입력해주세요"
                />
                {errors.password && <p className="mt-1 text-sm text-red-500 font-body-md">{errors.password}</p>}
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <input
                    id="remember-me"
                    name="remember-me"
                    type="checkbox"
                    className="h-4 w-4 rounded border-zinc-300 text-primary-600 focus:ring-primary-500"
                  />
                  <label htmlFor="remember-me" className="ml-2 block text-sm text-on-surface-variant font-body-md">
                    로그인 상태 유지
                  </label>
                </div>

                <button
                  type="button"
                  onClick={onPasswordResetClick}
                  className="font-label-md text-sm text-primary-600 hover:text-primary-700 transition-colors"
                >
                  비밀번호 찾기
                </button>
              </div>

              {errors.submit && <div className="p-3 bg-red-50 text-red-500 rounded-lg text-sm text-center font-body-md border border-red-100 mb-4">{errors.submit}</div>}

              <button
                type="submit"
                disabled={isLoading}
                className={`w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm font-label-md text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors text-lg ${
                  isLoading ? 'bg-primary-400 cursor-not-allowed opacity-70' : 'bg-primary-600 hover:bg-primary-700'
                }`}
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    로그인 중...
                  </span>
                ) : '로그인'}
              </button>
            </form>

            <div className="mt-8 text-center">
              <p className="font-body-md text-sm text-on-surface-variant">
                아직 계정이 없으신가요?{' '}
                <button
                  type="button"
                  onClick={onSignupClick}
                  className="font-label-md text-primary-600 hover:text-primary-700 transition-colors"
                >
                  회원가입
                </button>
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-zinc-50 border-t border-zinc-200 w-full py-6 flex flex-col md:flex-row justify-between items-center px-8 z-10 relative">
        <div className="flex gap-4 mt-4 md:mt-0">
          <a className="font-headline-md text-xs text-zinc-500 hover:text-primary-600 underline" href="#">개인정보처리방침</a>
          <a className="font-headline-md text-xs text-zinc-500 hover:text-primary-600 underline" href="#">이용약관</a>
          <a className="font-headline-md text-xs text-zinc-500 hover:text-primary-600 underline" href="#">도움말</a>
        </div>
      </footer>
    </div>
  );
}
