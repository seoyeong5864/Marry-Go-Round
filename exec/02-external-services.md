# 2. 외부 서비스 정보

## 2.1 AWS S3

| 항목 | 내용 |
|------|------|
| 용도 | 프로필 이미지 저장 |
| 가입 | AWS IAM + S3 버킷 (`ap-northeast-2`) |
| 설정 | `.env` → `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION`, `AWS_S3_BUCKET_NAME` |

브라우저 업로드 시 버킷 CORS에 서비스 도메인 허용.

---

## 2.2 Gmail SMTP

| 항목 | 내용 |
|------|------|
| 용도 | 이메일 인증 코드 |
| 가입 | Google 계정 + 앱 비밀번호 |
| 설정 | `.env` → `SMTP_HOST`, `SMTP_PORT`, `SMTP_USERNAME`, `SMTP_PASSWORD` |

---

## 2.3 도메인·TLS (배포)

- DNS A 레코드 → EC2
- Let's Encrypt → `LETSENCRYPT_DIR=/etc/letsencrypt`
- nginx prod가 `/`, `/api`, `/ws`, `/openvidu` 통합

---

## 2.4 자체 구축 (Compose)

OpenVidu, Ollama, PostgreSQL, Redis, RabbitMQ — EC2 Docker, 별도 SaaS 가입 없음.

---

## 2.5 미사용

Google Vision API, 소셜 로그인, MatterMost, 결제 PG.
