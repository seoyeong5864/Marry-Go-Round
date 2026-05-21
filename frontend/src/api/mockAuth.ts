export interface LoginResponse {
  userId: number;
  accessToken: string;
  tokenType: string;
  emailVerified: boolean;
}

export const login = async (email: string, password: string): Promise<LoginResponse> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (email === 'user@example.com' && password === 'Pass1234!') {
        resolve({
          userId: 1023,
          accessToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c',
          tokenType: 'Bearer',
          emailVerified: true,
        });
      } else {
        reject(new Error('401 Unauthorized: 이메일 또는 비밀번호가 일치하지 않습니다.'));
      }
    }, 1000);
  });
};

export const sendVerificationCode = async (email: string): Promise<{ message: string; expiresIn: number }> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        message: "인증번호가 발송되었습니다.",
        expiresIn: 300,
      });
    }, 1000);
  });
};

export const verifyCode = async (email: string, code: string): Promise<{ emailVerifyToken: string; message: string }> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (code === "123456") {
        resolve({
          emailVerifyToken: "ev_mock_token_123",
          message: "이메일 인증이 완료되었습니다.",
        });
      } else {
        reject({
          status_code: 400,
          message: "인증번호가 일치하지 않습니다.",
        });
      }
    }, 1000);
  });
};

export const verifyIdCard = async (formData: FormData): Promise<{ ocrToken: string; message: string }> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        ocrToken: "ocr_mock_token_999",
        message: "신분증 인증이 완료되었습니다. 원본 이미지는 즉시 삭제됩니다.",
      });
    }, 2000);
  });
};

export const registerUser = async (payload: any): Promise<{ userId: number; accessToken: string; tokenType: string; message: string }> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        userId: 1023,
        accessToken: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c",
        tokenType: "Bearer",
        message: "회원가입이 완료되었습니다.",
      });
    }, 1500);
  });
};
