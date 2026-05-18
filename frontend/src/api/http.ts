export interface ApiResponse<T> {
  statusCode?: number;
  message?: string;
  data?: T;
}

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

const API_BASE_URL = ((import.meta as any).env?.VITE_API_BASE_URL ?? '').replace(/\/$/, '');

const getAccessToken = () => localStorage.getItem('accessToken');

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getAccessToken();
  const headers = new Headers(options.headers);

  if (!headers.has('Content-Type') && options.body && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  // 인증 불필요 엔드포인트는 토큰 없이 요청
  const isPublicEndpoint =
    path === '/api/auth/email/send-code' ||
    path === '/api/auth/email/verify-code' ||
    path === '/api/auth/id-card/upload' ||
    path === '/api/auth/register' ||
    path === '/api/auth/login' ||
    path === '/api/users/check';
  if (!isPublicEndpoint && token && token !== 'undefined' && token !== 'null' && !headers.has('Authorization')) {
    const authHeader = token.startsWith('Bearer ') ? token : `Bearer ${token}`;
    headers.set('Authorization', authHeader);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    credentials: 'include',
    ...options,
    headers,
  });

  const contentType = response.headers.get('content-type') ?? '';
  const payload = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    throw new ApiError(payload?.message ?? 'API 요청에 실패했습니다.', response.status);
  }

  return (payload && 'data' in payload ? (payload as ApiResponse<T>).data : payload) as T;
}
