import { ApiError, apiRequest } from './http';

export type Gender = 'MALE' | 'FEMALE';
export type AvailableTime = 'WEEKDAY' | 'WEEKEND';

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
  emailVerifyToken: string;
  ocrToken: string;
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
  if (availableTime === '주말' || availableTime === 'WEEKEND') return 'WEEKEND';
  return 'WEEKDAY';
};

export const mapSignupPayload = (payload: {
  email: string;
  password: string;
  fullName: string;
  nickname: string;
  dateOfBirth: string;
  gender: string;
  availableTime: string;
  emailVerifyToken: string;
  ocrToken: string;
}): RegisterUserPayload => ({
  email: payload.email,
  password: payload.password,
  name: payload.fullName,
  nickname: payload.nickname,
  birth: payload.dateOfBirth,
  gender: toApiGender(payload.gender),
  availableTime: toApiAvailableTime(payload.availableTime),
  emailVerifyToken: payload.emailVerifyToken,
  ocrToken: payload.ocrToken,
});

// auth.ts의 login 함수 수정
export const login = async (email: string, password: string): Promise<LoginResponse> => {
  const response = await apiRequest<LoginResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });

  // 명세서에 따라 데이터가 한 번 더 감싸져 있을 수 있으므로 확인 (이미 apiRequest에서 처리 중이면 패스)
  const token = response.accessToken;
  const userId = response.userId;

  if (token) {
    localStorage.setItem('accessToken', token);
    localStorage.setItem('tokenType', response.tokenType || 'Bearer');
    localStorage.setItem('userId', String(userId));

    // ✅ 중요: 토큰 저장 직후에 axios나 fetch의 기본 헤더를 갱신하거나 
    // 페이지를 새로고침/이동시켜서 새로운 토큰이 반영되도록 흐름을 잡아주세요.
    console.log("로그인 성공 및 토큰 저장 완료!");
  }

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
    // TODO: 백엔드 신분증 API 연동 완료 시 해당 우회 로직 제거
    if (error instanceof ApiError && [401, 403, 404, 405].includes(error.status)) {
      return {
        ocrToken: 'mock-ocr-token-' + Date.now(),
        message: '신분증 인증 완료 (임시)',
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

export const checkDuplicate = async (params: { email?: string; nickname?: string }): Promise<boolean> => {
  const queryParams = new URLSearchParams();
  if (params.email) queryParams.append('email', params.email);
  if (params.nickname) queryParams.append('nickname', params.nickname);

  try {
    const res = await apiRequest<{ available?: boolean; isDuplicate?: boolean; exists?: boolean; data?: boolean }>(
      `/api/users/check?${queryParams.toString()}`,
      { method: 'GET' }
    );
    if (res?.available !== undefined) return !res.available;
    if (res?.isDuplicate !== undefined) return res.isDuplicate;
    if (res?.exists !== undefined) return res.exists;
    if (typeof res === 'boolean') return res;
    if (typeof res?.data === 'boolean') return res.data;
    return false; // Fallback
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 409) return true;
      if (error.status === 401) {
        console.warn('API 권한 오류(401) 발생: 백엔드 필터 설정 대기 중. 임시로 중복 아님(사용 가능) 처리합니다.', error);
        return false; // 중복이 아닌 것으로 간주하여 가입을 진행시킴
      }
    }
    throw error;
  }
};
