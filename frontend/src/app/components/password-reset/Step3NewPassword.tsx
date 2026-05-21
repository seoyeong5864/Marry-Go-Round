import { useState } from 'react';
import { Lock, ArrowLeft, Eye, EyeOff } from 'lucide-react';

interface Step3NewPasswordProps {
  onSubmit: () => void;
  onBack: () => void;
}

export function Step3NewPassword({ onSubmit, onBack }: Step3NewPasswordProps) {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<{ password?: string; confirmPassword?: string }>({});

  const validateForm = () => {
    const newErrors: { password?: string; confirmPassword?: string } = {};
    if (!password) newErrors.password = '비밀번호를 입력해주세요';
    else if (password.length < 6) newErrors.password = '비밀번호는 최소 6자 이상이어야 합니다';
    if (!confirmPassword) newErrors.confirmPassword = '비밀번호를 다시 입력해주세요';
    else if (password !== confirmPassword) newErrors.confirmPassword = '비밀번호가 일치하지 않습니다';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) onSubmit();
  };

  return (
    <div>
      <button
        onClick={onBack}
        className="mb-6 flex items-center gap-2 text-zinc-500 hover:text-zinc-700 transition-colors font-body-md text-sm"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>뒤로</span>
      </button>

      <div className="text-center mb-8">
        <div className="inline-flex p-3 bg-primary-100 rounded-full mb-4">
          <Lock className="w-8 h-8 text-primary-600" />
        </div>
        <h2 className="font-headline-lg text-on-surface font-semibold mb-2">새 비밀번호 설정</h2>
        <p className="font-body-md text-zinc-500">새로운 비밀번호를 입력해주세요</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block font-label-md text-sm text-on-surface mb-2">새 비밀번호</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => { setPassword(e.target.value); setErrors({ ...errors, password: undefined }); }}
              className={`w-full pl-10 pr-10 py-3 border rounded-xl focus:outline-none focus:ring-2 transition-all font-body-md text-on-surface ${
                errors.password ? 'border-red-300 focus:ring-red-200' : 'border-zinc-200 focus:ring-primary-200 focus:border-primary-400'
              }`}
              placeholder="새 비밀번호를 입력하세요"
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600">
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.password && <p className="mt-1.5 text-sm text-red-500 font-body-md">{errors.password}</p>}
        </div>

        <div>
          <label className="block font-label-md text-sm text-on-surface mb-2">비밀번호 확인</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <input
              type={showConfirmPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => { setConfirmPassword(e.target.value); setErrors({ ...errors, confirmPassword: undefined }); }}
              className={`w-full pl-10 pr-10 py-3 border rounded-xl focus:outline-none focus:ring-2 transition-all font-body-md text-on-surface ${
                errors.confirmPassword ? 'border-red-300 focus:ring-red-200' : 'border-zinc-200 focus:ring-primary-200 focus:border-primary-400'
              }`}
              placeholder="비밀번호를 다시 입력하세요"
            />
            <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600">
              {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.confirmPassword && <p className="mt-1.5 text-sm text-red-500 font-body-md">{errors.confirmPassword}</p>}
        </div>

        <button
          type="submit"
          className="w-full py-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-all active:scale-95 shadow-[0_4px_14px_rgba(219,39,119,0.3)] font-label-md"
        >
          비밀번호 변경
        </button>
      </form>

      <div className="mt-5 p-4 bg-primary-50 border border-primary-100 rounded-xl">
        <p className="text-sm text-primary-800 font-body-md">
          🔒 안전한 비밀번호를 위해 영문, 숫자, 특수문자를 조합하세요
        </p>
      </div>
    </div>
  );
}
