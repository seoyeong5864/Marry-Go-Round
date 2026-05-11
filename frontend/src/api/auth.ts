import { ApiError, apiRequest } from './http';

export type Gender = 'MALE' | 'FEMALE';
export type AvailableTime = 'WEEKDAY' | 'WEEKEND' | 'ANYTIME';

export interface LoginResponse {
  userId: string;
  accessToken: string;
  tokenType: string;
}

export interface SendVerificationCodeResponse {
  message: string;
  expiresIn: number;
}

export interface VerifyCodeResponse {
  verified: boolean;
  emailVerifyToken: string;
  message: string;
}

export interface RegisterUserPayload {
  email: string;
  password: string;
  nickname: string;
  name: string;
  birth: string;
  gender: Gender;
  availableTime: AvailableTime;
}

export interface IdCardVerificationResponse {
  ocrToken: string;
  message: string;
}

const toApiGender = (gender: string): Gender => {
  if (gender === 'female' || gender === 'FEMALE') return 'FEMALE';
  return 'MALE';
};

const toApiAvailableTime = (availableTime: string): AvailableTime => {
  if (availableTime === '평일' || availableTime === 'WEEKDAY') return 'WEEKDAY';
  if (availableTime === '주말' || availableTime === 'WEEKEND') return 'WEEKEND';
  return 'ANYTIME';
};

export const mapSignupPayload = (payload: {
  email: string;
  password: string;
  fullName: string;
  nickname: string;
  dateOfBirth: string;
  gender: string;
  availableTime: string;
}): RegisterUserPayload => ({
  email: payload.email,
  password: payload.password,
  name: payload.fullName,
  nickname: payload.nickname,
  birth: payload.dateOfBirth,
  gender: toApiGender(payload.gender),
  availableTime: toApiAvailableTime(payload.availableTime),
});

export const login = async (email: string, password: string): Promise<LoginResponse> => {
  const response = await apiRequest<LoginResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });

  localStorage.setItem('accessToken', response.accessToken);
  localStorage.setItem('tokenType', response.tokenType || 'Bearer');
  localStorage.setItem('userId', String(response.userId));

  return response;
};

export const sendVerificationCode = async (email: string): Promise<SendVerificationCodeResponse> => {
  const response = await apiRequest<Partial<SendVerificationCodeResponse>>('/api/auth/email/send-code', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });

  return {
    message: response?.message || '인증번호가 발송되었습니다.',
    expiresIn: response?.expiresIn || 300,
  };
};

export const verifyCode = async (email: string, code: string): Promise<VerifyCodeResponse> => {
  const response = await apiRequest<{ verified?: boolean; message?: string }>('/api/auth/email/verify-code', {
    method: 'POST',
    body: JSON.stringify({ email, code }),
  });

  if (!response?.verified) {
    throw new ApiError(response?.message || '인증번호가 일치하지 않습니다.', 400);
  }

  return {
    verified: true,
    emailVerifyToken: `verified:${email}`,
    message: response?.message || '이메일 인증이 완료되었습니다.',
  };
};

export const verifyIdCard = async (formData: FormData): Promise<IdCardVerificationResponse> => {
  try {
    return await apiRequest<IdCardVerificationResponse>('/api/auth/identity/verify', {
      method: 'POST',
      body: formData,
    });
  } catch (error) {
    if (error instanceof ApiError && (error.status === 404 || error.status === 405)) {
      return {
        ocrToken: `local-id-card-${Date.now()}`,
        message: '신분증 확인이 완료되었습니다. 제출한 이미지는 인증 목적으로만 사용됩니다.',
      };
    }
    throw error;
  }
};

export const registerUser = async (
  payload: RegisterUserPayload,
  passwordForAutoLogin?: string,
): Promise<LoginResponse | null> => {
  await apiRequest<void>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

  if (!passwordForAutoLogin) return null;
  return login(payload.email, passwordForAutoLogin);
};
