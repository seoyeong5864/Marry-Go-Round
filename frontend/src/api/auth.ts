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
}

export interface IdCardOcrResult {
  name?: string;
  birthday?: string;
  sex?: string;
  /** 주민번호 뒷자리 마스킹 JPEG (Base64) */
  maskedImageBase64?: string;
}

export interface IdCardVerificationResponse {
  status: 'SUCCESS' | 'INFO_MISMATCH' | 'OCR_FAILED';
  message: string;
  ocr: IdCardOcrResult;
  /** ocr.maskedImageBase64 와 동일 (루트에도 내려줌) */
  maskedImageBase64?: string;
}

/** OCR 응답에서 마스킹 이미지 Base64 추출 (camelCase / snake_case 모두) */
export const pickMaskedImageBase64 = (
  payload: { ocr?: IdCardOcrResult | Record<string, unknown>; maskedImageBase64?: string } | null | undefined,
): string | undefined => {
  if (!payload) return undefined;
  const root = payload.maskedImageBase64;
  if (typeof root === 'string' && root.length > 0) return root;
  const ocr = payload.ocr as Record<string, unknown> | undefined;
  if (!ocr) return undefined;
  const nested = ocr.maskedImageBase64 ?? ocr.masked_image_base64;
  return typeof nested === 'string' && nested.length > 0 ? nested : undefined;
};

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
  // 로그인 전 기존 토큰 제거 (만료/잔여 토큰이 헤더에 붙는 것을 방지)
  localStorage.removeItem('accessToken');
  localStorage.removeItem('tokenType');
  localStorage.removeItem('userId');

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

// 신분증 인증 API (이미지 파일과 사용자 정보를 함께 전송)
export const verifyIdCard = async (params: {
  email: string;
  name: string;
  birth: string;
  gender: string;
  idCardImage: File;
}): Promise<IdCardVerificationResponse> => {
  const formData = new FormData();
  formData.append('email', params.email);
  formData.append('name', params.name);
  formData.append('birth', params.birth);
  formData.append('gender', params.gender);
  formData.append('idCardImage', params.idCardImage); // 백엔드 필드명: idCardImage

  try {
    return await apiRequest<IdCardVerificationResponse>('/api/auth/id-card/upload', {
      method: 'POST',
      body: formData,
    });
  } catch (error) {
    // 백엔드 API 연동 시 에러가 나더라도 개발 중에는 다음 단계로 넘어갈 수 있도록 우회합니다.
    if (error instanceof ApiError && [400, 401, 403, 404, 405].includes(error.status)) {
      console.warn('OCR API 오류 발생(임시 우회):', error);
      return {
        status: 'OCR_FAILED',
        message: '신분증 이미지 인식에 실패했습니다. 이미지를 다시 촬영하여 업로드해 주세요.',
        ocr: {},
      };
    }
    throw error;
  }
};

export const registerUser = async (
  payload: RegisterUserPayload,
  images: File[],
  passwordForAutoLogin?: string,
): Promise<LoginResponse | null> => {
  const formData = new FormData();
  formData.append('request', new Blob([JSON.stringify(payload)], { type: 'application/json' }));
  images.forEach((file) => formData.append('images', file));

  await apiRequest<void>('/api/auth/register', {
    method: 'POST',
    body: formData,
  });

  if (!passwordForAutoLogin) return null;
  return login(payload.email, passwordForAutoLogin);
};

export const checkDuplicate = async (params: {
  email?: string;
  nickname?: string;
  /** 프로필 수정 시 본인 계정은 중복에서 제외 */
  excludeUserId?: string;
}): Promise<boolean> => {
  const queryParams = new URLSearchParams();
  
  // [수정] 백엔드 최신 스펙: 파라미터명을 직접 쓰지 않고 type과 value를 사용합니다.
  if (params.email) {
    queryParams.append('type', 'email');
    queryParams.append('value', params.email);
  } else if (params.nickname) {
    queryParams.append('type', 'nickname');
    queryParams.append('value', params.nickname);
    if (params.excludeUserId) {
      queryParams.append('excludeUserId', params.excludeUserId);
    }
  }

  try {
    const res = await apiRequest<any>(
      `/api/users/check?${queryParams.toString()}`,
      { method: 'GET' }
    );
    
    // [보강] 백엔드 응답 구조(res.data 등)에 상관없이 중복 여부를 안전하게 추출합니다.
    // 백엔드 UserServiceImpl에서 'available' 필드로 가용성을 보내주므로, !available이 중복 여부입니다.
    if (res?.data?.available !== undefined) return !res.data.available;
    if (res?.available !== undefined) return !res.available;

    const isDuplicate = 
      res?.isDuplicate ?? 
      res?.exists ?? 
      res?.data?.isDuplicate ?? 
      res?.data?.exists ?? 
      (typeof res?.data === 'boolean' ? res.data : false);
      
    return !!isDuplicate;
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 409) return true; // 409 Conflict는 명확한 중복임
      if (error.status === 401) {
        console.warn('API 권한 오류(401) 발생: 백엔드 필터 설정 대기 중. 임시로 중복 아님 처리합니다.', error);
        return false;
      }
    }
    throw error;
  }
};
