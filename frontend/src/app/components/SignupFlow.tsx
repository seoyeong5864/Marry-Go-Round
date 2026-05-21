import { useState } from 'react';
import { Step1BasicInfo } from './signup/Step1BasicInfo';
import { Step2Verification } from './signup/Step2Verification';
import { Step3ProfileImages } from './signup/Step3ProfileImages';
import { ProgressIndicator } from './signup/ProgressIndicator';
import { SignupSuccessModal } from './SignupSuccessModal';
import { PaperCard, TapeStrip, BulletinPin } from './PaperTextures';

interface SignupData {
  nickname: string;
  age: string;
  gender: string;
  regions: string[];
  availability: string;
  email: string;
  password: string;
  idDocument: File | null;
  employmentDoc: File | null;
  profileImages: File[];
  emailVerifyToken?: string;
}

interface SignupFlowProps {
  onComplete: () => void;
  onCancel: () => void;
  onLogin: () => void;
}

export function SignupFlow({ onComplete, onCancel, onLogin }: SignupFlowProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [signupData, setSignupData] = useState<SignupData>({
    nickname: '',
    age: '',
    gender: '',
    regions: [],
    availability: '',
    email: '',
    password: '',
    idDocument: null,
    employmentDoc: null,
    profileImages: [],
    emailVerifyToken: '',
  });

  const totalSteps = 3;

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = () => {
    console.log('Signup completed with data:', signupData);
    setShowSuccessModal(true);
  };

  const handleLoginClick = () => {
    setShowSuccessModal(false);
    onComplete();
    onLogin();
  };

  const updateSignupData = (data: Partial<SignupData>) => {
    setSignupData({ ...signupData, ...data });
  };

  return (
    <>
      <div className="min-h-screen flex items-center justify-center p-4" style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='200' height='200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' /%3E%3CfeColorMatrix values='0 0 0 0 0.85 0 0 0 0 0.75 0 0 0 0 0.6 0 0 0 1 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        backgroundColor: '#C4A57B',
      }}>
        <div className="w-full max-w-2xl relative">
          <ProgressIndicator currentStep={currentStep} totalSteps={totalSteps} />

          <div className="relative mt-8">
            <PaperCard rotation={-0.5} shadow="heavy" texture="white" className="rounded-3xl border-4 border-white/50 p-8 md:p-12">
              <TapeStrip type="washi" rotation={-4} className="-top-4 left-1/4 w-40 h-10" />
              <TapeStrip type="frosted" rotation={3} className="-top-4 right-1/4 w-32 h-10" />

              <BulletinPin className="top-6 left-8" color="#FF69B4" />
              <BulletinPin className="top-6 right-8" color="#6EC1E4" />

              {/* Decorative sticker */}
              <div className="absolute -top-6 -right-6 w-20 h-20 bg-gradient-to-br from-purple-300 to-primary-300 rounded-full border-4 border-white shadow-xl flex items-center justify-center text-3xl transform rotate-12">
                ✨
              </div>

              {currentStep === 1 && (
                <Step1BasicInfo
                  data={signupData}
                  onUpdate={updateSignupData}
                  onNext={handleNext}
                  onCancel={onCancel}
                />
              )}

              {currentStep === 2 && (
                <Step2Verification
                  data={signupData}
                  onUpdate={updateSignupData}
                  onNext={handleNext}
                  onPrevious={handlePrevious}
                />
              )}

              {currentStep === 3 && (
                <Step3ProfileImages
                  data={signupData}
                  onUpdate={updateSignupData}
                  onPrevious={handlePrevious}
                  onComplete={handleComplete}
                />
              )}
            </PaperCard>
          </div>

          {/* Decorative elements */}
          <div className="absolute -bottom-8 -left-8 text-4xl opacity-20 pointer-events-none transform rotate-12">💖</div>
          <div className="absolute -top-8 -right-8 text-3xl opacity-15 pointer-events-none transform -rotate-12">⭐</div>
        </div>
      </div>

      <SignupSuccessModal
        open={showSuccessModal}
        onOpenChange={setShowSuccessModal}
        onLogin={handleLoginClick}
      />
    </>
  );
}
