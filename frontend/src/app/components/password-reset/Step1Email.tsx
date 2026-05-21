import { useState } from 'react';
import { Mail, ArrowLeft } from 'lucide-react';

interface Step1EmailProps {
  onSubmit: (email: string) => void;
  onCancel: () => void;
}

export function Step1Email({ onSubmit, onCancel }: Step1EmailProps) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const validateEmail = (email: string) => {
    if (!email) return '이메일을 입력해주세요';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return '올바른 이메일 형식이 아닙니다';
    return '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validateEmail(email);
    if (validationError) { setError(validationError); return; }
    onSubmit(email);
  };

  return (
    <div>
      <button
        onClick={onCancel}
        className="mb-6 flex items-center gap-2 text-zinc-500 hover:text-zinc-700 transition-colors font-body-md text-sm"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>뒤로</span>
      </button>

      <div className="text-center mb-8">
        <div className="inline-flex p-3 bg-primary-100 rounded-full mb-4">
          <Mail className="w-8 h-8 text-primary-600" />
        </div>
        <h2 className="font-headline-lg text-on-surface font-semibold mb-2">비밀번호 재설정</h2>
        <p className="font-body-md text-zinc-500">가입하신 이메일 주소를 입력해주세요</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block font-label-md text-sm text-on-surface mb-2">이메일</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <input
              type="email"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setError(''); }}
              className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:outline-none focus:ring-2 transition-all font-body-md text-on-surface ${
                error
                  ? 'border-red-300 focus:ring-red-200'
                  : 'border-zinc-200 focus:ring-primary-200 focus:border-primary-400'
              }`}
              placeholder="email@example.com"
            />
          </div>
          {error && <p className="mt-1.5 text-sm text-red-500 font-body-md">{error}</p>}
        </div>

        <button
          type="submit"
          className="w-full py-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-all active:scale-95 font-label-md shadow-[0_4px_14px_rgba(219,39,119,0.3)]"
        >
          비밀번호 재설정 링크 보내기
        </button>
      </form>

      <div className="mt-5 p-4 bg-primary-50 border border-primary-100 rounded-xl">
        <p className="text-sm text-primary-800 font-body-md">
          💡 재설정 링크는 이메일로 전송되며, 24시간 동안 유효합니다.
        </p>
      </div>
    </div>
  );
}
