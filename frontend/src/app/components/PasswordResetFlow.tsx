import { useState } from 'react';
import { Step1Email } from './password-reset/Step1Email';
import { Step2Confirmation } from './password-reset/Step2Confirmation';
import { Step3NewPassword } from './password-reset/Step3NewPassword';
import { Step4Success } from './password-reset/Step4Success';
import { Heart } from 'lucide-react';

interface PasswordResetFlowProps {
  onClose: () => void;
  onLogin: () => void;
}

export function PasswordResetFlow({ onClose, onLogin }: PasswordResetFlowProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [email, setEmail] = useState('');

  const handleEmailSubmit = (submittedEmail: string) => {
    setEmail(submittedEmail);
    setCurrentStep(2);
  };

  const handlePasswordReset = () => setCurrentStep(4);

  const handleLoginClick = () => {
    onClose();
    onLogin();
  };

  const stepLabels = ['이메일 입력', '이메일 확인', '비밀번호 설정', '완료'];

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col">
      {/* Header */}
      <nav className="fixed top-0 w-full z-50 bg-white border-b border-zinc-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] antialiased">
        <div className="flex justify-between items-center max-w-xl mx-auto px-6 h-20">
          <button onClick={onClose} className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <img src="/logo.png" alt="Marry Go Round 로고" className="h-8 w-auto object-contain" />
            <span className="text-xl font-bold tracking-tight text-primary-600 font-display-lg hidden md:block">
              M<Heart className="w-4 h-4 inline fill-[#ba1a1a] text-[#ba1a1a]" />RRY Go Round
            </span>
          </button>
          <span className="font-label-md text-sm text-zinc-400">{currentStep} / {stepLabels.length}단계</span>
        </div>
      </nav>

      {/* Step Progress */}
      <div className="pt-20">
        <div className="max-w-xl mx-auto px-6 py-4">
          <div className="flex items-center gap-2">
            {stepLabels.map((label, idx) => (
              <div key={idx} className="flex-1 flex flex-col items-center gap-1">
                <div className={`h-1.5 w-full rounded-full transition-all duration-300 ${idx + 1 <= currentStep ? 'bg-primary-500' : 'bg-zinc-200'}`} />
                <span className={`text-xs font-body-md hidden md:block ${idx + 1 === currentStep ? 'text-primary-600 font-semibold' : 'text-zinc-400'}`}>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Card */}
      <div className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-zinc-100 p-8">
          {currentStep === 1 && <Step1Email onSubmit={handleEmailSubmit} onCancel={onClose} />}
          {currentStep === 2 && <Step2Confirmation email={email} onNext={() => setCurrentStep(3)} onBack={() => setCurrentStep(1)} />}
          {currentStep === 3 && <Step3NewPassword onSubmit={handlePasswordReset} onBack={() => setCurrentStep(2)} />}
          {currentStep === 4 && <Step4Success onLogin={handleLoginClick} />}
        </div>
      </div>
    </div>
  );
}
