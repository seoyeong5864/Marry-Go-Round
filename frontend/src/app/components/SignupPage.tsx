import { useState, useEffect, useRef } from 'react';
import { mapSignupPayload, registerUser, sendVerificationCode, verifyCode, verifyIdCard, pickMaskedImageBase64, checkDuplicate } from '../../api/auth';
import { OcrResultModal } from './OcrResultModal';

interface SignupPageProps {
  onComplete: (nickname?: string) => void;
  onBack: () => void;
  onLogin: () => void;
}

export function SignupPage({ onComplete, onBack, onLogin }: SignupPageProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    email: '',
    verificationCode: '',
    password: '',
    confirmPassword: '',
    fullName: '',
    nickname: '',
    dateOfBirth: '',
    gender: '',
    availableTime: '',
    emailVerifyToken: '',
  });
  const [emailVerified, setEmailVerified] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [timeLeft, setTimeLeft] = useState(300);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [idFile, setIdFile] = useState<File | null>(null);
  const [idMaskedPreviewUrl, setIdMaskedPreviewUrl] = useState<string | null>(null);
  const [idFilePreviewUrl, setIdFilePreviewUrl] = useState<string | null>(null);
  const [isAnalyzingId, setIsAnalyzingId] = useState(false);
  const [idAnalysisStatus, setIdAnalysisStatus] = useState<'SUCCESS' | 'INFO_MISMATCH' | 'OCR_FAILED' | null>(null);
  const [ocrModalOpen, setOcrModalOpen] = useState(false);
  const [isDraggingId, setIsDraggingId] = useState(false);
  const [profilePhotos, setProfilePhotos] = useState<File[]>([]);
  const [isDraggingPhotos, setIsDraggingPhotos] = useState(false);
  const [showPhotoWarning, setShowPhotoWarning] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [nicknameCheckStatus, setNicknameCheckStatus] = useState<'none' | 'checking' | 'available' | 'duplicate'>('none');
  const [emailCheckStatus, setEmailCheckStatus] = useState<'none' | 'checking' | 'available' | 'duplicate'>('none');
  const [birthYear, setBirthYear] = useState('');
  const [birthMonth, setBirthMonth] = useState('');
  const [birthDay, setBirthDay] = useState('');
  const birthMonthRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    return () => {
      if (idFilePreviewUrl) {
        URL.revokeObjectURL(idFilePreviewUrl);
      }
    };
  }, [idFilePreviewUrl]);
  const birthDayRef = useRef<HTMLInputElement>(null);

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleBirthInput = (
    part: 'year' | 'month' | 'day',
    value: string,
  ) => {
    const digits = value.replace(/\D/g, '');
    if (part === 'year') {
      const v = digits.slice(0, 4);
      setBirthYear(v);
      if (v.length === 4) birthMonthRef.current?.focus();
      const y = v, m = birthMonth, d = birthDay;
      if (y.length === 4 && m.length === 2 && d.length === 2)
        handleChange('dateOfBirth', `${y}-${m}-${d}`);
    } else if (part === 'month') {
      const v = digits.slice(0, 2);
      setBirthMonth(v);
      if (v.length === 2) birthDayRef.current?.focus();
      const y = birthYear, m = v, d = birthDay;
      if (y.length === 4 && m.length === 2 && d.length === 2)
        handleChange('dateOfBirth', `${y}-${m}-${d}`);
    } else {
      const v = digits.slice(0, 2);
      setBirthDay(v);
      const y = birthYear, m = birthMonth, d = v;
      if (y.length === 4 && m.length === 2 && d.length === 2)
        handleChange('dateOfBirth', `${y}-${m}-${d}`);
    }
  };

  useEffect(() => {
    let timer: any;
    if (verificationSent && !emailVerified && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setVerificationSent(false);
    }
    return () => clearInterval(timer);
  }, [verificationSent, emailVerified, timeLeft]);

  useEffect(() => {
    if (!formData.nickname.trim()) {
      setNicknameCheckStatus('none');
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const isDuplicate = await checkDuplicate({ nickname: formData.nickname });
        setNicknameCheckStatus(isDuplicate ? 'duplicate' : 'available');
      } catch (e) {
        setNicknameCheckStatus('none');
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [formData.nickname]);

  useEffect(() => {
    if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email) || emailVerified) {
      setEmailCheckStatus('none');
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const isDuplicate = await checkDuplicate({ email: formData.email });
        setEmailCheckStatus(isDuplicate ? 'duplicate' : 'available');
      } catch (e) {
        setEmailCheckStatus('none');
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [formData.email, emailVerified]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const handleSendVerification = async () => {
    if (!formData.email) {
      setErrors((prev) => ({ ...prev, email: '이메일을 입력해주세요' }));
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setErrors((prev) => ({ ...prev, email: '올바른 이메일 형식이 아닙니다' }));
      return;
    }

    setIsSending(true);
    setErrors((prev) => ({ ...prev, email: '' }));
    try {
      const isDuplicate = await checkDuplicate({ email: formData.email });
      if (isDuplicate) {
        setErrors((prev) => ({ ...prev, email: '이미 가입된 이메일입니다' }));
        setIsSending(false);
        return;
      }
      const res = await sendVerificationCode(formData.email);
      setVerificationSent(true);
      setTimeLeft(res.expiresIn || 300);
      setFormData((prev) => ({ ...prev, verificationCode: '' }));
    } catch (e) {
      setErrors((prev) => ({ ...prev, email: '인증번호 발송에 실패했습니다.' }));
    } finally {
      setIsSending(false);
    }
  };

  const handleVerifyCode = async () => {
    if (!formData.verificationCode) {
      setErrors((prev) => ({ ...prev, verificationCode: '인증 코드를 입력해주세요' }));
      return;
    }

    setIsVerifying(true);
    setErrors((prev) => ({ ...prev, verificationCode: '' }));
    try {
      const res = await verifyCode(formData.email, formData.verificationCode);
      setEmailVerified(true);
      setFormData((prev) => ({ ...prev, verificationCode: '', emailVerifyToken: res.emailVerifyToken }));
    } catch (e: any) {
      setErrors((prev) => ({ ...prev, verificationCode: e.message || '인증에 실패했습니다.' }));
    } finally {
      setIsVerifying(false);
    }
  };

  const passwordRules = {
    length: formData.password.length >= 8,
    hasLetterAndNumber: /[A-Za-z]/.test(formData.password) && /\d/.test(formData.password),
    hasSpecial: /[@$!%*#?&]/.test(formData.password),
  };
  const isPasswordValid = passwordRules.length && passwordRules.hasLetterAndNumber && passwordRules.hasSpecial;
  const isPasswordMatch = formData.password !== '' && formData.password === formData.confirmPassword;

  const validateStep1 = () => {
    const newErrors: Record<string, string> = {};

    if (!emailVerified) newErrors.email = '이메일 인증을 완료해주세요';
    if (!isPasswordValid) newErrors.password = '안전한 비밀번호 규칙을 충족해주세요';
    if (!isPasswordMatch) newErrors.confirmPassword = '비밀번호가 일치하지 않습니다';
    if (!formData.fullName) newErrors.fullName = '실명을 입력해주세요';
    if (nicknameCheckStatus !== 'available') newErrors.nickname = '사용 가능한 닉네임을 입력해주세요';
    if (!formData.dateOfBirth) newErrors.dateOfBirth = '생년월일을 선택해주세요';
    if (!formData.gender) newErrors.gender = '성별을 선택해주세요';
    if (!formData.availableTime) newErrors.availableTime = '참여 가능 시간을 선택해주세요';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = async (event?: React.FormEvent) => {
    event?.preventDefault();

    if (currentStep === 1) {
      if (validateStep1()) setCurrentStep(2);
      return;
    }

    if (currentStep === 2) {
      setCurrentStep(3);
      return;
    }

    if (profilePhotos.length < 3) {
      setShowPhotoWarning(true);
      return;
    }

    setIsRegistering(true);

    try {
      const payload = mapSignupPayload({
        email: formData.email,
        password: formData.password,
        fullName: formData.fullName,
        nickname: formData.nickname,
        dateOfBirth: formData.dateOfBirth,
        gender: formData.gender,
        availableTime: formData.availableTime,
      });

      await registerUser(payload, profilePhotos, formData.password);
      onComplete(formData.nickname);
    } catch (e) {
      console.error('Registration failed:', e);
      alert("회원가입 중 오류가 발생했습니다. 다시 시도해주세요.");
    } finally {
      setIsRegistering(false);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) setCurrentStep((prev) => prev - 1);
  };

  const setIdPreviewFromMaskedBase64 = (base64?: string) => {
    if (base64) {
      setIdMaskedPreviewUrl(`data:image/jpeg;base64,${base64}`);
    } else {
      setIdMaskedPreviewUrl(null);
    }
  };

  // 신분증 파일을 처리하고 백엔드 OCR API에 인증을 요청하는 함수
  const processIdFile = async (file: File) => {
    setIdFile(file);
    setIdMaskedPreviewUrl(null);
    setIdFilePreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(file);
    });
    setIsAnalyzingId(true);
    try {
      const res = await verifyIdCard({
        email: formData.email,
        name: formData.fullName,
        birth: formData.dateOfBirth,
        gender: formData.gender,
        idCardImage: file
      });

      setIdPreviewFromMaskedBase64(pickMaskedImageBase64(res));
      setIdAnalysisStatus(res.status);
      setOcrModalOpen(true);
    } catch (err) {
      console.error('OCR API 호출 에러:', err);
      setIdAnalysisStatus('OCR_FAILED');
      setOcrModalOpen(true);
      setIdFile(null);
      setIdMaskedPreviewUrl(null);
      setIdFilePreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
    } finally {
      setIsAnalyzingId(false);
    }
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      await processIdFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    if (!isAnalyzingId) setIsDraggingId(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDraggingId(false);
  };

  const handleDrop = async (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDraggingId(false);
    
    if (isAnalyzingId) return;
    
    const file = e.dataTransfer.files?.[0];
    if (file) {
      await processIdFile(file);
    }
  };

  const handleProfilePhotosChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files ? Array.from(event.target.files) : [];
    setProfilePhotos((prev) => [...prev, ...files].slice(0, 10));
  };

  const handlePhotoDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDraggingPhotos(true);
  };

  const handlePhotoDragLeave = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDraggingPhotos(false);
  };

  const handlePhotoDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDraggingPhotos(false);
    
    const files = e.dataTransfer.files ? Array.from(e.dataTransfer.files) : [];
    if (files.length > 0) {
      setProfilePhotos((prev) => [...prev, ...files].slice(0, 10));
    }
  };

  const removeProfilePhoto = (index: number) => {
    setProfilePhotos((prev) => prev.filter((_, currentIndex) => currentIndex !== index));
  };

  const isStep1Valid = 
    emailVerified &&
    isPasswordValid &&
    isPasswordMatch &&
    formData.fullName.trim() !== '' &&
    nicknameCheckStatus === 'available' &&
    formData.dateOfBirth !== '' &&
    formData.gender !== '' &&
    formData.availableTime !== '';

  const inputClass = (isError?: boolean, isSuccess?: boolean) => `
    block w-full px-4 py-3 rounded-xl border bg-white/50 backdrop-blur-sm text-zinc-900 placeholder-zinc-400 focus:bg-white focus:ring-2 transition-all font-pretendard text-sm shadow-[inset_0_2px_4px_rgba(0,0,0,0.01)]
    ${isError 
      ? 'border-red-300 focus:ring-red-100 focus:border-red-500' 
      : isSuccess 
        ? 'border-[#8B0000] focus:ring-[#8B0000]/10 focus:border-[#8B0000]' 
        : 'border-rose-200/65 hover:border-rose-300 focus:ring-[#8B0000]/10 focus:border-[#8B0000]'
    }
  `.trim();

  return (
    <div className="bg-[#FCFCFC] text-zinc-900 font-pretendard min-h-screen flex flex-col relative overflow-hidden">
      <style>{`
        @import url('https://cdn.jsdelivr.net/gh/orioncactus/pretendard/dist/web/static/pretendard.css');
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400;1,600&display=swap');
        @import url('https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@300;400;700;900&display=swap');
        @import url('https://fonts.googleapis.com/css2?family=Gowun+Batang:wght@400;700&display=swap');

        .font-pretendard { font-family: 'Pretendard', sans-serif; }
        .font-playfair { font-family: 'Playfair Display', serif; }
        .font-serif-kr { font-family: 'Noto Serif KR', serif; }
        .font-gowun { font-family: 'Gowun Batang', serif; }
      `}</style>
      <OcrResultModal
        open={ocrModalOpen}
        onOpenChange={setOcrModalOpen}
        status={idAnalysisStatus}
      />
      
      {/* Decorative background blobs - 로그인 페이지 스타일과 통일 */}
      <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-primary-300 rounded-full mix-blend-multiply filter blur-[120px] opacity-35 animate-blob pointer-events-none"></div>
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-pink-300 rounded-full mix-blend-multiply filter blur-[120px] opacity-35 animate-blob animation-delay-2000 pointer-events-none"></div>

      <header className="bg-white/40 backdrop-blur-md fixed top-0 w-full z-50 border-b border-white/50 shadow-sm flex justify-between items-center px-8 h-20 mx-auto">
        <div className="flex items-center gap-2 cursor-pointer transition-opacity hover:opacity-80 active:scale-95" onClick={onBack}>
          <img src="/main-logo.png" alt="Marry Go Round 로고" className="h-16 w-auto object-contain" />
        </div>
        <nav className="flex gap-6 items-center">
          <button onClick={onLogin} className="font-pretendard text-[16px] md:text-[18px] font-medium text-[#111111] hover:text-[#8B0000] transition-colors">
            Log in
          </button>
        </nav>
      </header>

      <main className="flex-grow flex items-center justify-center p-6 pt-28 pb-16 relative z-10 w-full bg-gradient-to-br from-primary-50 via-white to-primary-100">
        <div className="w-full max-w-4xl bg-white/60 backdrop-blur-2xl border border-white/60 shadow-[0_8px_40px_rgb(0,0,0,0.06)] rounded-[2.5rem] p-8 sm:p-12 animate-in slide-in-from-bottom-12 fade-in duration-1000">
          
          {/* Step Progress Bar */}
          <div className="mb-10">
            <div className="flex justify-between items-center mb-3">
              <span className="font-pretendard text-xs font-bold text-zinc-400 tracking-wider uppercase">Step {currentStep} of 3</span>
              <span className="font-playfair italic text-sm text-[#8B0000] font-semibold">
                {currentStep === 1 ? 'Account & Personal Details' : currentStep === 2 ? 'Identity Verification' : 'Profile Photos'}
              </span>
            </div>
            <div className="w-full bg-zinc-200/60 rounded-full h-1.5 overflow-hidden">
              <div 
                className="bg-[#8B0000] h-1.5 rounded-full transition-all duration-500 ease-in-out" 
                style={{ width: `${(currentStep / 3) * 100}%` }}
              />
            </div>
          </div>

          <form onSubmit={handleNext} className="space-y-8">
            {currentStep === 1 && (
              <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-x-12 gap-y-8 animate-in slide-in-from-right-8 fade-in duration-500">
                <div className="space-y-6">
                  <h3 className="font-playfair italic text-xl border-b border-rose-100 pb-2 text-[#8B0000] font-bold">Account Info</h3>

                  <div className="space-y-4">
                    <div>
                      <label className="block font-pretendard text-xs font-bold text-zinc-500 mb-1.5 uppercase tracking-wider" htmlFor="email-address">이메일 <span className="text-red-500">*</span></label>
                      <div className="flex gap-2">
                        <input
                          type="email"
                          id="email-address"
                          value={formData.email}
                          onChange={(event) => handleChange('email', event.target.value)}
                          disabled={emailVerified}
                          className={inputClass(emailCheckStatus === 'duplicate' || !!errors.email, emailCheckStatus === 'available' || emailVerified)}
                          placeholder="you@example.com"
                        />
                        <button
                          type="button"
                          onClick={handleSendVerification}
                          disabled={emailVerified || isSending || emailCheckStatus !== 'available'}
                          className="inline-flex items-center justify-center rounded-xl px-5 py-3 bg-[#8B0000] hover:bg-[#600000] text-white font-pretendard text-sm font-semibold shadow-md active:scale-95 transition-all disabled:opacity-50 disabled:scale-100 whitespace-nowrap cursor-pointer"
                        >
                          <span>{emailVerified ? '인증 완료' : isSending ? '발송 중...' : verificationSent ? '재발송' : '인증하기'}</span>
                        </button>
                      </div>
                      {emailCheckStatus === 'available' && <p className="mt-1.5 text-xs text-green-600 flex items-center gap-1"><span className="material-symbols-outlined text-[16px]">check_circle</span>사용 가능한 이메일입니다</p>}
                      {emailCheckStatus === 'duplicate' && <p className="mt-1.5 text-xs text-red-500 flex items-center gap-1"><span className="material-symbols-outlined text-[16px]">error</span>이미 사용 중인 이메일입니다</p>}
                      {emailCheckStatus === 'none' && errors.email && <p className="mt-1.5 text-xs text-red-500 font-medium">{errors.email}</p>}
                    </div>

                    {verificationSent && !emailVerified && (
                      <div className="animate-in slide-in-from-top-2 duration-300">
                        <label className="block font-pretendard text-xs font-bold text-zinc-500 mb-1.5 uppercase tracking-wider" htmlFor="verification-code">인증 코드 <span className="text-red-500">*</span></label>
                        <div className="flex gap-2">
                          <div className="relative flex-1">
                            <input
                              type="text"
                              id="verification-code"
                              value={formData.verificationCode}
                              onChange={(event) => handleChange('verificationCode', event.target.value)}
                              className={inputClass(!!errors.verificationCode)}
                              placeholder="인증 코드 6자리 입력"
                              maxLength={6}
                            />
                            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-[#8B0000] font-bold">
                              {formatTime(timeLeft)}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={handleVerifyCode}
                            disabled={isVerifying}
                            className="px-5 py-3 bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl text-sm font-semibold shadow-md active:scale-95 transition-all disabled:opacity-50 cursor-pointer"
                          >
                            {isVerifying ? '확인 중...' : '확인'}
                          </button>
                        </div>
                        {errors.verificationCode && <p className="mt-1.5 text-xs text-red-500 font-medium">{errors.verificationCode}</p>}
                      </div>
                    )}
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block font-pretendard text-xs font-bold text-zinc-500 mb-1.5 uppercase tracking-wider" htmlFor="password">비밀번호 <span className="text-red-500">*</span></label>
                      <input
                        type="password"
                        id="password"
                        value={formData.password}
                        onChange={(event) => handleChange('password', event.target.value)}
                        className={inputClass(!!errors.password)}
                        placeholder="안전한 비밀번호를 입력해주세요"
                      />
                      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
                        <p className={`text-xs flex items-center gap-1.5 font-medium ${passwordRules.length ? 'text-green-600' : 'text-zinc-400'}`}>
                          <span className="material-symbols-outlined text-[15px]">{passwordRules.length ? 'check_circle' : 'radio_button_unchecked'}</span>
                          8자 이상
                        </p>
                        <p className={`text-xs flex items-center gap-1.5 font-medium ${passwordRules.hasLetterAndNumber ? 'text-green-600' : 'text-zinc-400'}`}>
                          <span className="material-symbols-outlined text-[15px]">{passwordRules.hasLetterAndNumber ? 'check_circle' : 'radio_button_unchecked'}</span>
                          영문, 숫자 포함
                        </p>
                        <p className={`text-xs flex items-center gap-1.5 font-medium ${passwordRules.hasSpecial ? 'text-green-600' : 'text-zinc-400'}`}>
                          <span className="material-symbols-outlined text-[15px]">{passwordRules.hasSpecial ? 'check_circle' : 'radio_button_unchecked'}</span>
                          특수문자 포함
                        </p>
                      </div>
                      {errors.password && <p className="mt-1.5 text-xs text-red-500 font-medium">{errors.password}</p>}
                    </div>

                    <div>
                      <label className="block font-pretendard text-xs font-bold text-zinc-500 mb-1.5 uppercase tracking-wider" htmlFor="confirm-password">비밀번호 확인 <span className="text-red-500">*</span></label>
                      <input
                        type="password"
                        id="confirm-password"
                        value={formData.confirmPassword}
                        onChange={(event) => handleChange('confirmPassword', event.target.value)}
                        className={inputClass(formData.confirmPassword !== '' && !isPasswordMatch)}
                        placeholder="비밀번호를 한 번 더 입력해주세요"
                      />
                      {formData.confirmPassword && (
                        <p className={`mt-2 text-xs flex items-center gap-1.5 font-medium ${isPasswordMatch ? 'text-green-600' : 'text-red-500'}`}>
                          <span className="material-symbols-outlined text-[15px]">{isPasswordMatch ? 'check_circle' : 'error'}</span>
                          {isPasswordMatch ? '비밀번호가 일치합니다' : '비밀번호가 일치하지 않습니다'}
                        </p>
                      )}
                      {errors.confirmPassword && <p className="mt-1.5 text-xs text-red-500 font-medium">{errors.confirmPassword}</p>}
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <h3 className="font-playfair italic text-xl border-b border-rose-100 pb-2 text-[#8B0000] font-bold">Personal Details</h3>

                  <div className="space-y-4">
                    <div>
                      <label className="block font-pretendard text-xs font-bold text-zinc-500 mb-1.5 uppercase tracking-wider" htmlFor="real-name">실명 <span className="text-red-500">*</span></label>
                      <input
                        type="text"
                        id="real-name"
                        value={formData.fullName}
                        onChange={(event) => handleChange('fullName', event.target.value)}
                        className={inputClass(!!errors.fullName)}
                        placeholder="신분증과 동일한 이름"
                      />
                      {errors.fullName ? (
                        <p className="mt-1.5 text-xs text-red-500 font-medium">{errors.fullName}</p>
                      ) : (
                        <p className="mt-1 text-xs text-zinc-400 font-light">주민등록증의 실명과 일치해야 본인인증이 가능합니다.</p>
                      )}
                    </div>

                    <div>
                      <label className="block font-pretendard text-xs font-bold text-zinc-500 mb-1.5 uppercase tracking-wider" htmlFor="nickname">닉네임 <span className="text-red-500">*</span></label>
                      <input
                        type="text"
                        id="nickname"
                        value={formData.nickname}
                        onChange={(event) => handleChange('nickname', event.target.value)}
                        className={inputClass(nicknameCheckStatus === 'duplicate' || !!errors.nickname, nicknameCheckStatus === 'available')}
                        placeholder="어떻게 불러드릴까요?"
                      />
                      {nicknameCheckStatus === 'available' && <p className="mt-1.5 text-xs text-green-600 flex items-center gap-1"><span className="material-symbols-outlined text-[16px]">check_circle</span>사용 가능한 닉네임입니다</p>}
                      {nicknameCheckStatus === 'duplicate' && <p className="mt-1.5 text-xs text-red-500 flex items-center gap-1"><span className="material-symbols-outlined text-[16px]">error</span>이미 사용 중인 닉네임입니다</p>}
                      {errors.nickname && <p className="mt-1.5 text-xs text-red-500 font-medium">{errors.nickname}</p>}
                    </div>

                    <div>
                      <label className="block font-pretendard text-xs font-bold text-zinc-500 mb-1.5 uppercase tracking-wider">생년월일 <span className="text-red-500">*</span></label>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          inputMode="numeric"
                          placeholder="YYYY"
                          maxLength={4}
                          value={birthYear}
                          onChange={(e) => handleBirthInput('year', e.target.value)}
                          className="w-24 rounded-xl border border-rose-200/60 bg-white/50 px-4 py-3 text-center focus:bg-white focus:border-[#8B0000] focus:ring-2 focus:ring-[#8B0000]/10 transition-all text-sm font-semibold"
                        />
                        <span className="text-sm font-semibold text-zinc-500 font-pretendard">년</span>
                        <input
                          ref={birthMonthRef}
                          type="text"
                          inputMode="numeric"
                          placeholder="MM"
                          maxLength={2}
                          value={birthMonth}
                          onChange={(e) => handleBirthInput('month', e.target.value)}
                          className="w-16 rounded-xl border border-rose-200/60 bg-white/50 px-4 py-3 text-center focus:bg-white focus:border-[#8B0000] focus:ring-2 focus:ring-[#8B0000]/10 transition-all text-sm font-semibold"
                        />
                        <span className="text-sm font-semibold text-zinc-500 font-pretendard">월</span>
                        <input
                          ref={birthDayRef}
                          type="text"
                          inputMode="numeric"
                          placeholder="DD"
                          maxLength={2}
                          value={birthDay}
                          onChange={(e) => handleBirthInput('day', e.target.value)}
                          className="w-16 rounded-xl border border-rose-200/60 bg-white/50 px-4 py-3 text-center focus:bg-white focus:border-[#8B0000] focus:ring-2 focus:ring-[#8B0000]/10 transition-all text-sm font-semibold"
                        />
                        <span className="text-sm font-semibold text-zinc-500 font-pretendard">일</span>
                      </div>
                      {errors.dateOfBirth && <p className="mt-1.5 text-xs text-red-500 font-medium">{errors.dateOfBirth}</p>}
                    </div>

                    {/* 성별 남성/여성 박스 선택형으로 수정 */}
                    <div>
                      <label className="block font-pretendard text-xs font-bold text-zinc-500 mb-2 uppercase tracking-wider">성별 <span className="text-red-500">*</span></label>
                      <div className="flex gap-3">
                        {[
                          { value: 'male', label: '남성' },
                          { value: 'female', label: '여성' },
                        ].map((option) => (
                          <button
                            key={option.value}
                            type="button"
                            onClick={() => handleChange('gender', option.value)}
                            className={`flex-1 px-4 py-3 rounded-xl border font-pretendard text-sm font-semibold transition-all text-center cursor-pointer ${
                              formData.gender === option.value
                                ? 'bg-[#8B0000]/10 border-[#8B0000] text-[#8B0000]'
                                : 'border-rose-200/60 bg-white/70 text-zinc-600 hover:bg-rose-50/50 hover:border-[#8B0000]'
                            }`}
                          >
                            {option.label}
                          </button>
                        ))}
                      </div>
                      {errors.gender && <p className="mt-1.5 text-xs text-red-500 font-medium">{errors.gender}</p>}
                    </div>

                    <div>
                      <label className="block font-pretendard text-xs font-bold text-zinc-500 mb-2 uppercase tracking-wider">참여 가능 시간 <span className="text-red-500">*</span></label>
                      <div className="flex gap-3">
                        {[
                          { value: 'WEEKDAY', label: '평일' },
                          { value: 'WEEKEND', label: '주말' },
                        ].map((time) => (
                          <button
                            key={time.value}
                            type="button"
                            onClick={() => handleChange('availableTime', time.value)}
                            className={`flex-1 px-4 py-3 rounded-xl border font-pretendard text-sm font-semibold transition-all text-center cursor-pointer ${
                              formData.availableTime === time.value
                                ? 'bg-[#8B0000]/10 border-[#8B0000] text-[#8B0000]'
                                : 'border-rose-200/60 bg-white/70 text-zinc-600 hover:bg-rose-50/50 hover:border-[#8B0000]'
                            }`}
                          >
                            {time.label}
                          </button>
                        ))}
                      </div>
                      {errors.availableTime && <p className="mt-1.5 text-xs text-red-500 font-medium">{errors.availableTime}</p>}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="flex flex-col min-h-full w-full animate-in slide-in-from-right-8 fade-in duration-500">
                <div className="mb-10">
                  <h2 className="font-playfair text-[32px] font-extrabold text-zinc-900 mb-2">Identity Verification</h2>
                  <p className="font-pretendard text-sm text-zinc-500 leading-relaxed break-keep">
                    안전하고 진정성 있는 인연을 만들기 위해 주민등록증을 통한 본인 인증을 진행해 주세요.<br />
                    업로드된 신분증 정보는 본인 인증 완료 후 즉시 안전하게 마스킹 처리되며 타인에게 절대 공개되지 않습니다.
                  </p>
                </div>

                <div className="mb-8">
                  <label 
                    className={`block border-2 border-dashed rounded-2xl p-10 text-center transition-all duration-300 cursor-pointer group relative overflow-hidden ${
                      isDraggingId 
                        ? 'border-[#8B0000] bg-[#8B0000]/5' 
                        : 'border-rose-200/60 bg-white/50 hover:bg-rose-50/20 hover:border-[#8B0000]'
                    }`}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                  >
                    <input type="file" accept=".jpg,.jpeg,.png,.pdf" className="hidden" onChange={handleFileChange} disabled={isAnalyzingId} />
                    {idFile ? (
                      isAnalyzingId ? (
                        <div className="flex flex-col items-center py-4">
                          <svg className="animate-spin h-12 w-12 text-[#8B0000] mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          <h3 className="text-sm font-semibold text-zinc-750 font-pretendard">{idFile.name}</h3>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center">
                          <div className="relative w-full max-w-xs aspect-[1.6] rounded-xl overflow-hidden mb-4 shadow-md border border-zinc-200">
                            <img
                              src={idMaskedPreviewUrl ?? idFilePreviewUrl ?? ''}
                              alt="신분증 미리보기"
                              className="w-full h-full object-cover"
                            />
                            <div className={`absolute inset-0 ${idAnalysisStatus === 'SUCCESS' ? 'bg-emerald-500/20' : 'bg-red-500/20'} flex items-center justify-center backdrop-blur-[1px]`}>
                              <div className="bg-white rounded-full p-1.5 shadow-md">
                                <span className={`material-symbols-outlined ${idAnalysisStatus === 'SUCCESS' ? 'text-emerald-600' : 'text-red-500'} text-3xl block`}>
                                  {idAnalysisStatus === 'SUCCESS' ? 'check_circle' : 'cancel'}
                                </span>
                              </div>
                            </div>
                          </div>
                          <h3 className="text-sm font-bold text-zinc-700 mb-1">{idFile.name}</h3>
                          <p className="text-xs text-zinc-400 hover:text-[#8B0000] hover:underline font-light transition-colors">클릭해서 파일 재선택</p>
                        </div>
                      )
                    ) : (
                      <div className="flex flex-col items-center py-6">
                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-rose-50/50 mb-4 group-hover:scale-110 transition-transform duration-300">
                          <span className="material-symbols-outlined text-[#8B0000] text-3xl">cloud_upload</span>
                        </div>
                        <h3 className="text-base font-bold text-zinc-800 mb-1 font-pretendard">주민등록증 파일을 이곳에 놓거나 클릭하세요</h3>
                        <p className="text-xs text-zinc-400 font-light font-pretendard">JPG, PNG 또는 PDF (최대 10MB)</p>
                      </div>
                    )}
                  </label>
                </div>

                <div className="mb-6 bg-zinc-50/50 rounded-2xl p-6 border border-rose-100">
                  <h4 className="font-pretendard text-xs font-bold text-[#8B0000] mb-4 uppercase tracking-wider">업로드 전 확인사항</h4>
                  <ul className="space-y-3">
                    {[
                      '이름, 생년월일, 사진이 선명하게 보이도록 촬영해주세요.',
                      '빛 반사나 흔들림 없이 밝은 곳에서 촬영해주세요.',
                      '서류의 네 모서리가 모두 화면 안에 들어와야 합니다.',
                    ].map((item) => (
                      <li className="flex items-start gap-2.5" key={item}>
                        <span className="material-symbols-outlined text-[#8B0000] text-lg shrink-0">check_circle</span>
                        <span className="text-sm text-zinc-600 font-light leading-relaxed">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mb-6 bg-emerald-50/30 rounded-2xl p-5 flex items-start gap-4 border border-emerald-100/50">
                  <span className="material-symbols-outlined text-emerald-600 mt-0.5">shield_locked</span>
                  <div>
                    <h4 className="text-sm font-bold text-emerald-800 mb-0.5">개인정보는 안전하게 보호됩니다</h4>
                    <p className="text-xs text-emerald-700 font-light leading-relaxed">
                      제출한 정보는 실명 및 본인 식별을 위한 인증 목적으로만 사용되며, 타인에게 절대 노출되거나 공개 프로필에 표시되지 않습니다.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {currentStep === 3 && (
              <div className="flex flex-col min-h-full w-full animate-in slide-in-from-right-8 fade-in duration-500">
                <div className="mb-8">
                  <h2 className="font-playfair text-[32px] font-extrabold text-zinc-900 mb-2">Profile & Interest Photos</h2>
                  <p className="font-pretendard text-sm text-zinc-500 leading-relaxed break-keep">
                    나의 관심사와 취향을 나타낼 수 있는 멋진 사진들을 등록해주세요. (최소 3장, 최대 10장)<br />
                    AI가 이미지를 심층 분석하여 성향과 취향이 가장 닮아있는 이성을 정교하게 매칭해 드립니다.<br />
                    <span className="text-[#8B0000] font-semibold">※ 첫 번째 업로드된 사진은 매칭 전 대표 이미지로 보여집니다.</span>
                  </p>
                </div>

                <label
                  className={`block border-2 border-dashed rounded-2xl p-10 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-300 mb-8 group shadow-sm ${
                    isDraggingPhotos 
                      ? 'border-[#8B0000] bg-[#8B0000]/5' 
                      : 'border-rose-200/60 bg-white/50 hover:bg-rose-50/20 hover:border-[#8B0000]'
                  }`}
                  onDragOver={handlePhotoDragOver}
                  onDragLeave={handlePhotoDragLeave}
                  onDrop={handlePhotoDrop}
                >
                  <input type="file" accept=".jpg,.jpeg,.png,.webp" className="hidden" multiple onChange={handleProfilePhotosChange} />
                  <div className="bg-rose-50/50 w-16 h-16 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                    <span className="material-symbols-outlined text-[#8B0000] text-3xl">cloud_upload</span>
                  </div>
                  <h3 className="text-base font-bold text-zinc-800 mb-1 font-pretendard">사진을 마우스로 끌어다 놓거나 클릭해 주세요</h3>
                  <p className="text-xs text-zinc-400 font-light font-pretendard">JPG, PNG 또는 WEBP. 파일당 최대 5MB</p>
                </label>

                <div className="flex justify-between items-center mb-4 border-b border-rose-100 pb-2">
                  <h2 className="font-pretendard text-sm font-bold text-zinc-700">업로드 완료 목록</h2>
                  <span className="font-pretendard text-xs font-semibold text-[#8B0000]">{profilePhotos.length}/10장 업로드됨</span>
                </div>

                {profilePhotos.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mb-8">
                    {profilePhotos.map((file, index) => (
                      <div key={`${file.name}-${index}`} className="aspect-[3/4] relative rounded-xl overflow-hidden shadow-md group border border-rose-100/50">
                        <img alt={`업로드한 사진 ${index + 1}`} className="w-full h-full object-cover" src={URL.createObjectURL(file)} />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <button type="button" onClick={() => removeProfilePhoto(index)} className="w-10 h-10 bg-white/20 hover:bg-white/40 text-white rounded-full backdrop-blur-sm transition-colors flex items-center justify-center cursor-pointer">
                            <span className="material-symbols-outlined">delete</span>
                          </button>
                        </div>
                        <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-lg text-xs font-bold text-[#8B0000] shadow-sm">{index === 0 ? '대표' : index + 1}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="pt-8 flex flex-col sm:flex-row gap-4 justify-between border-t border-rose-100">
              {currentStep > 1 ? (
                <button
                  type="button"
                  onClick={handlePrevious}
                  className="w-full sm:w-auto px-6 py-3.5 font-pretendard font-semibold text-sm text-[#8B0000] hover:bg-[#8B0000]/5 rounded-xl transition-all order-2 sm:order-1 flex items-center justify-center gap-2 cursor-pointer border border-rose-200/50"
                >
                  <span className="material-symbols-outlined text-[20px]">arrow_back</span>
                  이전 단계
                </button>
              ) : (
                <div className="hidden sm:block order-1" />
              )}

              <div className="flex gap-4 w-full sm:w-auto order-1 sm:order-2">
                <button
                  type="submit"
                  disabled={(currentStep === 1 && !isStep1Valid) || (currentStep === 2 && idAnalysisStatus !== 'SUCCESS') || (currentStep === 3 && isRegistering)}
                  className={`w-full sm:w-auto px-8 py-3.5 text-white font-pretendard font-semibold text-sm rounded-xl focus:outline-none focus:ring-2 focus:ring-[#8B0000]/30 transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer ${
                    currentStep === 3 && profilePhotos.length < 3
                      ? 'bg-zinc-300 hover:bg-zinc-400 cursor-pointer shadow-none'
                      : 'bg-[#8B0000] hover:bg-[#600000] shadow-[0_4px_20px_rgba(139,0,0,0.25)] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-[#8B0000] disabled:shadow-none'
                  }`}
                >
                  {isRegistering && currentStep === 3 ? (
                    <>
                      <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      가입 처리 중...
                    </>
                  ) : (
                    <>
                      {currentStep === 1 ? '다음 단계' : currentStep === 2 ? '인증 완료 및 다음' : '가입 완료'}
                      {currentStep < 3 && <span className="material-symbols-outlined text-[20px]">arrow_forward</span>}
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>

          {currentStep === 1 && (
            <div className="mt-8 text-center border-t border-rose-100/50 pt-6">
              <p className="font-pretendard text-xs text-zinc-400">
                가입하면 <a className="font-semibold text-[#8B0000] hover:underline" href="#">이용약관</a> 및{' '}
                <a className="font-semibold text-[#8B0000] hover:underline" href="#">개인정보처리방침</a>에 동의하게 됩니다.
              </p>
            </div>
          )}
        </div>
      </main>

      <footer className="w-full py-8 flex flex-col md:flex-row justify-center items-center gap-6 z-10 relative bg-white/40 border-t border-white/50">
        <div className="flex gap-6 font-pretendard text-xs text-zinc-500 font-light">
          <a className="hover:text-[#8B0000] transition-colors cursor-pointer" href="#">개인정보처리방침</a>
          <a className="hover:text-[#8B0000] transition-colors cursor-pointer" href="#">이용약관</a>
          <a className="hover:text-[#8B0000] transition-colors cursor-pointer" href="#">고객지원</a>
        </div>
      </footer>

      {/* Photo Validation Modal */}
      {showPhotoWarning && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl p-8 max-w-sm w-full mx-4 shadow-2xl animate-in zoom-in-95 duration-200 flex flex-col items-center text-center font-pretendard">
            <div className="w-16 h-16 bg-rose-50 rounded-full flex items-center justify-center mb-6">
              <span className="material-symbols-outlined text-[#8B0000] text-3xl">photo_library</span>
            </div>
            <h3 className="font-pretendard font-bold text-lg text-zinc-900 mb-2">사진이 부족해요</h3>
            <p className="text-sm text-zinc-500 mb-8 break-keep">
              취향이 닮은 상대방을 매칭하기 위해 최소 3장 이상의 사진이 필요해요!
            </p>
            <button
              onClick={() => setShowPhotoWarning(false)}
              className="w-full py-3.5 bg-[#8B0000] hover:bg-[#600000] text-white font-semibold rounded-xl transition-all shadow-md active:scale-98 cursor-pointer"
            >
              사진 더 등록하기
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
