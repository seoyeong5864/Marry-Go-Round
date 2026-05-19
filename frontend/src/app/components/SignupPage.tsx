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

  return (
    <div className="bg-transparent text-on-background font-body-md min-h-screen flex flex-col">
      <OcrResultModal
        open={ocrModalOpen}
        onOpenChange={setOcrModalOpen}
        status={idAnalysisStatus}
      />
      <header className="bg-white/70 backdrop-blur-md fixed top-0 w-full z-50 border-b border-white/50 shadow-sm flex justify-between items-center px-6 h-16 mx-auto transition-all">
        <div className="flex items-center gap-2 cursor-pointer" onClick={onBack}>
          <img src="/logo.png" alt="Marry Go Round 로고" className="h-8 w-auto object-contain" />
          <span className="text-xl font-bold tracking-tight text-primary-600 font-display-lg hidden md:block">Marry Go Round</span>
        </div>
        <nav className="hidden md:flex gap-6 items-center">
          <button onClick={onLogin} className="font-headline-md text-sm font-medium text-on-surface-variant hover:text-primary-600 transition-colors active:opacity-80">
            로그인
          </button>
        </nav>
      </header>

      <main className="flex-grow flex justify-center items-center p-6 lg:p-12 pt-24 min-h-screen relative bg-gradient-to-br from-primary-50 via-white to-primary-100 overflow-hidden">
        {/* Decorative blobs */}
        <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-primary-300 rounded-full mix-blend-multiply filter blur-[100px] opacity-40 animate-blob"></div>
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-pink-300 rounded-full mix-blend-multiply filter blur-[100px] opacity-40 animate-blob animation-delay-2000"></div>

        <div className="w-full max-w-4xl bg-white/60 backdrop-blur-2xl border border-white/60 shadow-[0_8px_40px_rgb(0,0,0,0.06)] rounded-[2.5rem] overflow-hidden flex flex-col z-10 animate-in slide-in-from-bottom-12 fade-in duration-1000 mt-8 mb-12">
          <div className="w-full flex flex-col justify-center bg-transparent">
            <div className="w-full max-w-5xl mx-auto p-8 sm:p-12 lg:p-16">
            {currentStep === 1 && (
              <div className="mb-10">
                <h2 className="font-headline-md text-headline-md text-on-surface">계정 만들기</h2>
                <p className="mt-2 font-body-lg text-body-lg text-on-surface-variant">1 / 3단계</p>
              </div>
            )}

            <form onSubmit={handleNext} className="space-y-8">
              {currentStep === 1 && (
                <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-x-12 gap-y-8 animate-in slide-in-from-right-8 fade-in duration-500">
                  <div className="space-y-6">
                    <h3 className="font-headline-md text-xl border-b border-surface-variant pb-2 text-on-surface">계정 정보</h3>

                    <div className="space-y-4">
                      <div>
                        <label className="block font-label-md text-label-md text-on-surface mb-1" htmlFor="email-address">이메일 <span className="text-red-500">*</span></label>
                        <div className="flex gap-2">
                          <input
                            type="email"
                            id="email-address"
                            value={formData.email}
                            onChange={(event) => handleChange('email', event.target.value)}
                            disabled={emailVerified}
                            className={`block flex-1 rounded-lg border bg-surface-bright text-on-surface focus:ring-primary-500 font-body-md text-body-md px-4 py-2 disabled:bg-gray-100 ${emailCheckStatus === 'duplicate' ? 'border-red-500 focus:border-red-500' : 'border-zinc-300 focus:border-primary-500'}`}
                            placeholder="you@example.com"
                          />
                          <button
                            type="button"
                            onClick={handleSendVerification}
                            disabled={emailVerified || isSending || emailCheckStatus !== 'available'}
                            className="inline-flex items-center justify-center rounded-lg border border-surface-variant bg-surface-container px-4 py-2 font-label-md text-label-md text-on-surface hover:bg-surface-container-high focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 disabled:opacity-50 whitespace-nowrap transition-colors"
                          >
                            <span>{emailVerified ? '인증 완료' : isSending ? '발송 중...' : verificationSent ? '재발송' : '인증하기'}</span>
                          </button>
                        </div>
                        {emailCheckStatus === 'available' && <p className="mt-1 text-sm text-green-600 flex items-center gap-1"><span className="material-symbols-outlined text-[16px]">check_circle</span>사용 가능한 이메일입니다</p>}
                        {emailCheckStatus === 'duplicate' && <p className="mt-1 text-sm text-red-500 flex items-center gap-1"><span className="material-symbols-outlined text-[16px]">error</span>이미 사용 중인 이메일입니다</p>}
                        {emailCheckStatus === 'none' && errors.email && <p className="mt-1 text-sm text-red-500">{errors.email}</p>}
                      </div>

                      {verificationSent && !emailVerified && (
                        <div>
                          <label className="block font-label-md text-label-md text-on-surface mb-1" htmlFor="verification-code">인증 코드 <span className="text-red-500">*</span></label>
                          <div className="flex flex-row gap-2">
                            <div className="relative flex-1">
                              <input
                                type="text"
                                id="verification-code"
                                value={formData.verificationCode}
                                onChange={(event) => handleChange('verificationCode', event.target.value)}
                                className="block w-full rounded-lg border border-zinc-300 bg-surface-bright text-on-surface focus:border-primary-500 focus:ring-primary-500 font-body-md text-body-md px-4 py-2"
                                placeholder="인증 코드 6자리 입력"
                                maxLength={6}
                              />
                              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-red-500 font-medium">
                                {formatTime(timeLeft)}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={handleVerifyCode}
                              disabled={isVerifying}
                              className="shrink-0 px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 whitespace-nowrap disabled:opacity-50"
                            >
                              {isVerifying ? '확인 중...' : '확인'}
                            </button>
                          </div>
                          {errors.verificationCode && <p className="mt-1 text-sm text-red-500">{errors.verificationCode}</p>}
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block font-label-md text-label-md text-on-surface mb-1" htmlFor="password">비밀번호 <span className="text-red-500">*</span></label>
                      <input
                        type="password"
                        id="password"
                        value={formData.password}
                        onChange={(event) => handleChange('password', event.target.value)}
                        className="block w-full rounded-lg border border-zinc-300 bg-surface-bright text-on-surface focus:border-primary-500 focus:ring-primary-500 font-body-md text-body-md px-4 py-2"
                        placeholder="안전한 비밀번호를 입력해주세요"
                      />
                      <div className="mt-3 flex flex-col sm:flex-row gap-2 sm:gap-4">
                        <p className={`text-sm flex items-center gap-1 ${passwordRules.length ? 'text-green-600' : 'text-zinc-500'}`}>
                          <span className="material-symbols-outlined text-[16px]">{passwordRules.length ? 'check_circle' : 'radio_button_unchecked'}</span>
                          8자 이상
                        </p>
                        <p className={`text-sm flex items-center gap-1 ${passwordRules.hasLetterAndNumber ? 'text-green-600' : 'text-zinc-500'}`}>
                          <span className="material-symbols-outlined text-[16px]">{passwordRules.hasLetterAndNumber ? 'check_circle' : 'radio_button_unchecked'}</span>
                          영문, 숫자 포함
                        </p>
                        <p className={`text-sm flex items-center gap-1 ${passwordRules.hasSpecial ? 'text-green-600' : 'text-zinc-500'}`}>
                          <span className="material-symbols-outlined text-[16px]">{passwordRules.hasSpecial ? 'check_circle' : 'radio_button_unchecked'}</span>
                          특수문자 포함
                        </p>
                      </div>
                      {errors.password && <p className="mt-1 text-sm text-red-500">{errors.password}</p>}

                      <div className="mt-4">
                        <label className="block font-label-md text-label-md text-on-surface mb-1" htmlFor="confirm-password">비밀번호 확인 <span className="text-red-500">*</span></label>
                        <input
                          type="password"
                          id="confirm-password"
                          value={formData.confirmPassword}
                          onChange={(event) => handleChange('confirmPassword', event.target.value)}
                          className="block w-full rounded-lg border border-zinc-300 bg-surface-bright text-on-surface focus:border-primary-500 focus:ring-primary-500 font-body-md text-body-md px-4 py-2"
                          placeholder="비밀번호를 한 번 더 입력해주세요"
                        />
                        {formData.confirmPassword && (
                          <p className={`mt-2 text-sm flex items-center gap-1 ${isPasswordMatch ? 'text-green-600' : 'text-red-500'}`}>
                            <span className="material-symbols-outlined text-[16px]">{isPasswordMatch ? 'check_circle' : 'error'}</span>
                            {isPasswordMatch ? '비밀번호가 일치합니다' : '비밀번호가 일치하지 않습니다'}
                          </p>
                        )}
                        {errors.confirmPassword && <p className="mt-1 text-sm text-red-500">{errors.confirmPassword}</p>}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <h3 className="font-headline-md text-xl border-b border-surface-variant pb-2 text-on-surface">기본 정보</h3>

                    <div className="space-y-4">
                      <div>
                        <label className="block font-label-md text-label-md text-on-surface mb-1" htmlFor="real-name">실명 <span className="text-red-500">*</span></label>
                        <input
                          type="text"
                          id="real-name"
                          value={formData.fullName}
                          onChange={(event) => handleChange('fullName', event.target.value)}
                          className="block w-full rounded-lg border border-zinc-300 bg-surface-bright text-on-surface focus:border-primary-500 focus:ring-primary-500 font-body-md text-body-md px-4 py-2"
                          placeholder="신분증과 동일한 이름"
                        />
                        {errors.fullName ? (
                          <p className="mt-1 text-sm text-red-500">{errors.fullName}</p>
                        ) : (
                          <p className="mt-1 font-body-md text-sm text-on-surface-variant">신분증과 같은 이름을 입력해주세요.</p>
                        )}
                      </div>

                      <div>
                        <label className="block font-label-md text-label-md text-on-surface mb-1" htmlFor="nickname">닉네임 <span className="text-red-500">*</span></label>
                        <input
                          type="text"
                          id="nickname"
                          value={formData.nickname}
                          onChange={(event) => handleChange('nickname', event.target.value)}
                          className={`block w-full rounded-lg border bg-surface-bright text-on-surface focus:ring-primary-500 font-body-md text-body-md px-4 py-2 ${
                            nicknameCheckStatus === 'duplicate' ? 'border-red-500 focus:border-red-500' : 'border-zinc-300 focus:border-primary-500'
                          }`}
                          placeholder="어떻게 불러드릴까요?"
                        />
                        {nicknameCheckStatus === 'available' &&<p className="mt-1 text-sm text-green-600 flex items-center gap-1"><span className="material-symbols-outlined text-[16px]">check_circle</span>사용 가능한 닉네임입니다</p>}
                        {nicknameCheckStatus === 'duplicate' && <p className="mt-1 text-sm text-red-500 flex items-center gap-1"><span className="material-symbols-outlined text-[16px]">error</span>이미 사용 중인 닉네임입니다</p>}
                        {errors.nickname && <p className="mt-1 text-sm text-red-500">{errors.nickname}</p>}
                      </div>
                    </div>

                    <div>
                      <label className="block font-label-md text-label-md text-on-surface mb-1">생년월일 <span className="text-red-500">*</span></label>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          inputMode="numeric"
                          placeholder="YYYY"
                          maxLength={4}
                          value={birthYear}
                          onChange={(e) => handleBirthInput('year', e.target.value)}
                          className="w-24 rounded-lg border border-zinc-300 bg-surface-bright text-on-surface focus:border-primary-500 focus:ring-primary-500 font-body-md text-body-md px-4 py-2 text-center"
                        />
                        <span className="font-body-md text-body-md text-on-surface">년</span>
                        <input
                          ref={birthMonthRef}
                          type="text"
                          inputMode="numeric"
                          placeholder="MM"
                          maxLength={2}
                          value={birthMonth}
                          onChange={(e) => handleBirthInput('month', e.target.value)}
                          className="w-16 rounded-lg border border-zinc-300 bg-surface-bright text-on-surface focus:border-primary-500 focus:ring-primary-500 font-body-md text-body-md px-4 py-2 text-center"
                        />
                        <span className="font-body-md text-body-md text-on-surface">월</span>
                        <input
                          ref={birthDayRef}
                          type="text"
                          inputMode="numeric"
                          placeholder="DD"
                          maxLength={2}
                          value={birthDay}
                          onChange={(e) => handleBirthInput('day', e.target.value)}
                          className="w-16 rounded-lg border border-zinc-300 bg-surface-bright text-on-surface focus:border-primary-500 focus:ring-primary-500 font-body-md text-body-md px-4 py-2 text-center"
                        />
                        <span className="font-body-md text-body-md text-on-surface">일</span>
                      </div>
                      {errors.dateOfBirth && <p className="mt-1 text-sm text-red-500">{errors.dateOfBirth}</p>}
                    </div>

                    <fieldset>
                      <legend className="block font-label-md text-label-md text-on-surface mb-2">성별 <span className="text-red-500">*</span></legend>
                      <div className="flex space-x-6">
                        {[
                          { value: 'male', label: '남성' },
                          { value: 'female', label: '여성' },
                        ].map((option) => (
                          <div className="flex items-center" key={option.value}>
                            <input
                              type="radio"
                              id={`gender-${option.value}`}
                              name="gender"
                              value={option.value}
                              checked={formData.gender === option.value}
                              onChange={(event) => handleChange('gender', event.target.value)}
                              className="h-4 w-4 border-surface-variant text-primary-600 focus:ring-primary-500"
                            />
                            <label className="ml-3 font-body-md text-body-md text-on-surface block" htmlFor={`gender-${option.value}`}>{option.label}</label>
                          </div>
                        ))}
                      </div>
                      {errors.gender && <p className="mt-1 text-sm text-red-500">{errors.gender}</p>}
                    </fieldset>

                    <div>
                      <label className="block font-label-md text-label-md text-on-surface mb-2">참여 가능 시간 <span className="text-red-500">*</span></label>
                      <div className="flex flex-wrap gap-3">
                        {[
                          { value: 'WEEKDAY', label: '평일' },
                          { value: 'WEEKEND', label: '주말' },
                        ].map((time) => (
                          <button
                            key={time.value}
                            type="button"
                            onClick={() => handleChange('availableTime', time.value)}
                            className={`flex-1 min-w-[100px] px-4 py-3 rounded-lg border font-body-md text-sm transition-all text-center ${
                              formData.availableTime === time.value
                                ? 'bg-primary-100 border-primary-500 text-primary-900'
                                : 'border-surface-variant bg-surface-bright text-on-surface hover:bg-surface-container hover:border-primary-500'
                            }`}
                          >
                            {time.label}
                          </button>
                        ))}
                      </div>
                      {errors.availableTime && <p className="mt-1 text-sm text-red-500">{errors.availableTime}</p>}
                    </div>
                  </div>
                </div>
              )}

              {currentStep === 2 && (
                <div className="flex flex-col min-h-full w-full animate-in slide-in-from-right-8 fade-in duration-500">
                  <div className="mb-12">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-label-md text-label-md text-zinc-500">2 / 3단계</span>
                      <span className="font-label-md text-label-md text-primary-600">본인 인증</span>
                    </div>
                    <div className="w-full bg-zinc-200 rounded-full h-2">
                      <div className="bg-primary-600 h-2 rounded-full w-2/3 transition-all duration-500 ease-in-out" />
                    </div>
                  </div>

                  <div className="mb-10">
                    <h2 className="font-headline-md text-headline-md text-on-surface mb-4">본인 인증</h2>
                    <p className="font-body-md text-body-md text-on-surface-variant break-keep max-w-[760px]">
                      <span className="block">안전한 커뮤니티 운영을 위해 주민등록증을 업로드해주세요.</span>
                      <span className="block">공개 프로필에는 표시되지 않습니다.</span>
                    </p>
                  </div>


                  <div className="mb-8">
                    <label 
                      className={`block border-dashed rounded-xl p-10 text-center transition-all duration-300 cursor-pointer group relative overflow-hidden ${
                        isDraggingId 
                          ? 'border-primary-400 bg-primary-50 border-[3px]' 
                          : 'border-2 border-zinc-300 bg-zinc-50 hover:bg-zinc-100 hover:border-primary-600'
                      }`}
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                    >
                      <input type="file" accept=".jpg,.jpeg,.png,.pdf" className="hidden" onChange={handleFileChange} disabled={isAnalyzingId} />
                      {idFile ? (
                        isAnalyzingId ? (
                          <div className="flex flex-col items-center">
                            <svg className="animate-spin h-12 w-12 text-primary-600 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            <h3 className="font-label-md text-label-md text-on-surface mb-2">{idFile.name}</h3>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center">
                            <div className="relative w-full max-w-xs aspect-[1.6] rounded-lg overflow-hidden mb-4 shadow-sm border border-zinc-200">
                              <img
                                src={idMaskedPreviewUrl ?? idFilePreviewUrl ?? ''}
                                alt="신분증 미리보기 (주민번호 뒷자리 마스킹)"
                                className="w-full h-full object-cover"
                              />
                              <div className={`absolute inset-0 ${idAnalysisStatus === 'SUCCESS' ? 'bg-green-500/20' : 'bg-red-500/20'} flex items-center justify-center backdrop-blur-[1px]`}>
                                <div className="bg-white rounded-full p-1 shadow-md">
                                  <span className={`material-symbols-outlined ${idAnalysisStatus === 'SUCCESS' ? 'text-green-600' : 'text-red-500'} text-4xl block`}>
                                    {idAnalysisStatus === 'SUCCESS' ? 'check_circle' : 'cancel'}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <h3 className="font-label-md text-label-md text-on-surface mb-2">{idFile.name}</h3>
                            <p className="font-body-md text-body-md text-zinc-500 text-sm hover:underline">클릭해서 다른 파일로 변경</p>
                          </div>
                        )
                      ) : (
                        <div className="flex flex-col items-center">
                          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary-100 mb-4 group-hover:scale-110 transition-transform">
                            <span className="material-symbols-outlined text-primary-600 text-3xl">cloud_upload</span>
                          </div>
                          <h3 className="font-label-md text-label-md text-on-surface mb-2">주민등록증 파일을 업로드해주세요</h3>
                          <p className="font-body-md text-body-md text-on-surface-variant text-sm">JPG, PNG 또는 PDF (최대 10MB)</p>
                        </div>
                      )}
                    </label>
                  </div>

                  <div className="mb-10 bg-zinc-50 rounded-lg p-6 border border-zinc-200">
                    <h4 className="font-label-md text-label-md text-on-surface mb-4">업로드 전 확인사항</h4>
                    <ul className="space-y-3">
                      {[
                        '이름, 생년월일, 사진이 선명하게 보이도록 촬영해주세요.',
                        '빛 반사나 흔들림 없이 밝은 곳에서 촬영해주세요.',
                        '서류의 네 모서리가 모두 화면 안에 들어와야 합니다.',
                      ].map((item) => (
                        <li className="flex items-start gap-3" key={item}>
                          <span className="material-symbols-outlined text-primary-600 text-xl shrink-0 mt-0.5">check_circle</span>
                          <span className="font-body-md text-body-md text-sm text-on-surface-variant">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mb-10 bg-primary-50 rounded-lg p-5 flex items-start gap-4">
                    <span className="material-symbols-outlined text-primary-600 mt-1">shield_locked</span>
                    <div>
                      <h4 className="font-label-md text-label-md text-on-surface mb-1">개인정보는 안전하게 보호됩니다</h4>
                      <p className="font-body-md text-body-md text-sm text-on-surface-variant">
                        제출한 정보는 인증 목적으로만 사용되며 공개 프로필에는 표시되지 않습니다.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {currentStep === 3 && (
                <div className="flex flex-col min-h-full w-full max-w-2xl mx-auto animate-in slide-in-from-right-8 fade-in duration-500">
                  <div className="mb-8">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-label-md text-label-md text-zinc-500">3 / 3단계</span>
                      <span className="font-label-md text-label-md text-primary-600">프로필 사진</span>
                    </div>
                    <div className="w-full bg-zinc-200 rounded-full h-2">
                      <div className="bg-primary-600 h-2 rounded-full w-full transition-all duration-500 ease-in-out" />
                    </div>
                  </div>

                  <div className="mb-8">
                    <h2 className="font-headline-md text-headline-md text-on-surface mb-4">관심사 이미지 등록</h2>
                    <p className="font-body-md text-body-md text-on-surface-variant text-sm">
                      나의 관심사를 나타낼 수 있는 사진을 업로드 해주세요. (최소 3장, 최대 10장)<br />
                      AI가 이미지를 분석하여 관심사가 유사한 상대와 매칭해드립니다.<br />
                      첫 번째로 업로드한 사진은 대표이미지로 등록됩니다.
                    </p>
                  </div>

                  <label
                    className={`block border-dashed rounded-xl p-10 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-300 mb-8 group shadow-sm ${
                      isDraggingPhotos 
                        ? 'border-primary-400 bg-primary-50 border-[3px]' 
                        : 'border-2 border-zinc-300 bg-zinc-50 hover:bg-zinc-100 hover:border-primary-600'
                    }`}
                    onDragOver={handlePhotoDragOver}
                    onDragLeave={handlePhotoDragLeave}
                    onDrop={handlePhotoDrop}
                  >
                    <input type="file" accept=".jpg,.jpeg,.png,.webp" className="hidden" multiple onChange={handleProfilePhotosChange} />
                    <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-200">
                      <span className="material-symbols-outlined text-primary-600 text-3xl">cloud_upload</span>
                    </div>
                    <h3 className="font-label-md text-label-md text-on-surface mb-2">사진을 업로드해주세요</h3>
                    <p className="font-body-md text-body-md text-on-surface-variant text-sm">JPG, PNG 또는 WEBP. 파일당 최대 5MB</p>
                  </label>

                  <div className="flex justify-between items-center mb-4">
                    <h2 className="font-label-md text-label-md text-on-surface">내 사진</h2>
                    <span className="font-body-md text-body-md text-primary-600 font-medium text-sm">{profilePhotos.length}/10장 업로드됨</span>
                  </div>

                  {profilePhotos.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mb-8">
                      {profilePhotos.map((file, index) => (
                        <div key={`${file.name}-${index}`} className="aspect-[3/4] relative rounded-lg overflow-hidden shadow-sm group">
                          <img alt={`업로드한 사진 ${index + 1}`} className="w-full h-full object-cover" src={URL.createObjectURL(file)} />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <button type="button" onClick={() => removeProfilePhoto(index)} className="w-10 h-10 bg-white/20 hover:bg-white/40 text-white rounded-full backdrop-blur-sm transition-colors flex items-center justify-center">
                              <span className="material-symbols-outlined">delete</span>
                            </button>
                          </div>
                          <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded text-xs font-bold text-primary-600 shadow-sm">{index + 1}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="pt-8 flex flex-col sm:flex-row gap-4 justify-between border-t border-zinc-200">
                {currentStep > 1 ? (
                  <button
                    type="button"
                    onClick={handlePrevious}
                    className="w-full sm:w-auto px-6 py-3 font-label-md text-label-md text-zinc-600 hover:bg-zinc-100 rounded-lg transition-colors order-2 sm:order-1 flex items-center justify-center gap-2"
                  >
                    <span className="material-symbols-outlined text-[20px]">arrow_back</span>
                    이전
                  </button>
                ) : (
                  <div className="hidden sm:block order-1" />
                )}

                <div className="flex gap-4 w-full sm:w-auto order-1 sm:order-2">
                    <button
                      type="submit"
                    disabled={(currentStep === 1 && !isStep1Valid) || (currentStep === 2 && idAnalysisStatus !== 'SUCCESS') || (currentStep === 3 && isRegistering)}
                    className={`w-full sm:w-auto px-8 py-3 text-white font-label-md text-label-md rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-all active:scale-95 flex items-center justify-center gap-2 ${
                      currentStep === 3 && profilePhotos.length < 3
                        ? 'bg-zinc-300 hover:bg-zinc-400 cursor-pointer shadow-none'
                        : 'bg-primary-600 hover:bg-primary-700 shadow-[0_4px_20px_rgba(219,39,119,0.3)] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-primary-600'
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
                        {currentStep === 1 ? '다음 단계' : currentStep === 2 ? '인증 제출하기' : '가입 완료'}
                        {currentStep === 3 && <span className="material-symbols-outlined text-[20px]">arrow_forward</span>}
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>

            {currentStep === 1 && (
              <div className="mt-6 text-center">
                <p className="font-body-md text-sm text-on-surface-variant">
                  가입하면 <a className="font-label-md text-primary-600 hover:text-primary-700" href="#">이용약관</a> 및{' '}
                  <a className="font-label-md text-primary-600 hover:text-primary-700" href="#">개인정보처리방침</a>에 동의하게 됩니다.
                </p>
              </div>
            )}
          </div>
          </div>
        </div>
      </main>
      {/* Photo Validation Modal */}
      {showPhotoWarning && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl p-8 max-w-sm w-full mx-4 shadow-2xl animate-in zoom-in-95 duration-200 flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mb-6">
              <span className="material-symbols-outlined text-primary-600 text-3xl">photo_library</span>
            </div>
            <h3 className="font-headline-md text-xl text-zinc-900 mb-2">사진이 부족해요</h3>
            <p className="font-body-md text-zinc-600 mb-8 break-keep">
              더 멋진 매칭을 위해 사진이 3장 이상 필요해요!
            </p>
            <button
              onClick={() => setShowPhotoWarning(false)}
              className="w-full py-3.5 bg-primary-600 hover:bg-primary-700 text-white font-label-md rounded-xl transition-colors shadow-sm"
            >
              사진 더 등록하기
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
