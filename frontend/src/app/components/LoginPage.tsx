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
  const [isShaking, setIsShaking] = useState(false);
  const emailInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setTimeout(() => emailInputRef.current?.focus(), 100);
  }, []);

  const triggerShake = () => {
    setIsShaking(true);
    setTimeout(() => setIsShaking(false), 500);
  };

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
        triggerShake();
      } finally {
        setIsLoading(false);
      }
    } else {
      triggerShake();
    }
  };

  return (
    <div className="bg-gradient-to-br from-primary-50 via-white to-primary-100 text-zinc-900 font-body-md min-h-screen flex flex-col relative overflow-hidden">
      {/* Decorative background blobs */}
      <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-primary-300 rounded-full mix-blend-multiply filter blur-[120px] opacity-30 animate-blob pointer-events-none"></div>
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-pink-300 rounded-full mix-blend-multiply filter blur-[120px] opacity-30 animate-blob animation-delay-2000 pointer-events-none"></div>

      <header className="bg-white/40 backdrop-blur-md fixed top-0 w-full z-50 border-b border-white/50 shadow-sm flex justify-between items-center px-6 h-16 mx-auto">
        <div className="flex items-center gap-2 cursor-pointer transition-opacity hover:opacity-80 active:scale-95" onClick={onBack}>
          <img src="/logo.png" alt="Marry Go Round 로고" className="h-8 w-auto object-contain" />
          <span className="text-xl font-bold tracking-tight text-primary-600 font-display-lg hidden md:block">Marry Go Round</span>
        </div>
      </header>

      <main className="flex-grow flex items-center justify-center p-6 pt-24 relative z-10 w-full">
        <div className={`w-full max-w-[480px] bg-white/60 backdrop-blur-2xl border border-white/60 shadow-[0_8px_40px_rgb(0,0,0,0.06)] rounded-[2.5rem] p-8 sm:p-12 animate-in slide-in-from-bottom-12 fade-in duration-1000 ${isShaking ? 'animate-[shake_0.5s_ease-in-out]' : ''}`}>
          
          <div className="mb-10 text-center">
            <h1 className="font-display-lg text-[32px] leading-[44px] font-extrabold text-zinc-900 break-keep">
              반가워요!<br />
              <span className="text-primary-600">다시 만나서 기뻐요.</span>
            </h1>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-4">
              <div className="relative">
                <input
                  ref={emailInputRef}
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setErrors({ ...errors, email: undefined });
                  }}
                  className={`block w-full px-5 py-4 rounded-2xl border-none bg-white/50 backdrop-blur-sm text-zinc-900 placeholder-zinc-400 focus:bg-white focus:ring-2 transition-all font-body-lg text-lg shadow-[inset_0_2px_4px_rgba(0,0,0,0.02)] ${
                    errors.email ? 'focus:ring-red-400 ring-1 ring-red-400' : 'focus:ring-primary-500'
                  }`}
                  placeholder="이메일 주소"
                />
                {errors.email && <p className="mt-2 text-sm text-red-500 font-medium px-1 animate-in slide-in-from-top-1 fade-in duration-200">{errors.email}</p>}
              </div>

              <div className="relative">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setErrors({ ...errors, password: undefined });
                  }}
                  className={`block w-full px-5 py-4 rounded-2xl border-none bg-white/50 backdrop-blur-sm text-zinc-900 placeholder-zinc-400 focus:bg-white focus:ring-2 transition-all font-body-lg text-lg shadow-[inset_0_2px_4px_rgba(0,0,0,0.02)] ${
                    errors.password ? 'focus:ring-red-400 ring-1 ring-red-400' : 'focus:ring-primary-500'
                  }`}
                  placeholder="비밀번호"
                />
                {errors.password && <p className="mt-2 text-sm text-red-500 font-medium px-1 animate-in slide-in-from-top-1 fade-in duration-200">{errors.password}</p>}
              </div>
            </div>

            {errors.submit && (
              <div className="p-4 bg-red-50/80 backdrop-blur-md text-red-500 rounded-xl text-sm text-center font-medium border border-red-100 animate-in slide-in-from-top-2 fade-in duration-300">
                {errors.submit}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className={`w-full h-[60px] rounded-2xl font-bold text-lg text-white shadow-xl hover:shadow-2xl active:scale-95 transition-all duration-300 mt-6 ${
                isLoading ? 'bg-primary-400 cursor-wait' : 'bg-primary-600 hover:bg-primary-700'
              }`}
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                </span>
              ) : '로그인'}
            </button>
          </form>

          <div className="mt-10 flex items-center justify-center gap-4 text-[13px] font-medium text-zinc-500">
            <span className="text-zinc-400">아직 계정이 없으신가요?</span>
            <button onClick={onSignupClick} className="text-primary-600 font-bold hover:text-primary-700 transition-colors">회원가입</button>
          </div>
        </div>
      </main>

      <footer className="w-full py-6 flex flex-col md:flex-row justify-center items-center gap-4 z-10 relative">
        <div className="flex gap-4">
          <a className="font-medium text-xs text-zinc-400 hover:text-primary-600 transition-colors" href="#">개인정보처리방침</a>
          <a className="font-medium text-xs text-zinc-400 hover:text-primary-600 transition-colors" href="#">이용약관</a>
          <a className="font-medium text-xs text-zinc-400 hover:text-primary-600 transition-colors" href="#">도움말</a>
        </div>
      </footer>
      
      {/* Custom Keyframes for Shake Animation */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
          20%, 40%, 60%, 80% { transform: translateX(5px); }
        }
      `}} />
    </div>
  );
}
