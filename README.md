# 메리고라운드(Marry Go Round)

## 📌 프로젝트 소개
<strong>메리고라운드(Marry Go Round)</strong>는 AI가 라이프스타일 사진을 분석해 취향이 맞는 상대를 자동으로 매칭해주는 <strong>온라인 화상 로테이션 소개팅 서비스</strong>입니다. 사용자는 자신의 일상 사진을 업로드하면 Gemma4 VLM이 이를 분석해 취향 태그를 추출하고, 유사도를 기반으로 남4 여4 그룹 매칭이 이루어집니다. 매칭된 참가자들은 화상 채팅 라운드에서 짧은 시간 동안 여러 상대를 만나고, 라운드 종류 후 투표와 1:1 채팅으로 관계를 이어갈 수 있습니다.

- 프로젝트 기간: 26.04.06 ~ 26.05.21
- 팀원 구성: 5인 (BE 2, FE 1, AI 2)

## ✨ 주요 기능

| 기능 | 설명 |
| --- | --- |
| AI 이미지 태깅 | 회원가입 시 업로드한 라이프스타일 사진을 분석해 아웃도어·감성카페·반려동물 등 10개 카테고리 중 최대 3개의 태그를 자동 부여합니다. |
| AI 취향 매칭 | 이미지 태그 유사도를 기반으로 남4·여4 그룹을 구성하고, 주중/주말로 분류해 소개팅 세션을 배정합니다. |
| 화상 소개팅 | 각 라운드당 10분씩 상대방과 화상 연결을 통해 소개팅을 진행하고, 다음 라운드로 자동 배정됩니다. |
| 투표 & 매칭 결과 | 각 라운드 종료 후 관심 있는 상대에게 투표하며, 상호 투표 시 최종 매칭이 이루어집니다. |
| 1:1 채팅 | WebSocket(STOMP) 기반의 실시간 채팅을 지원합니다. |
| 본인 인증 | 직장/경력 증명서 OCR 인증을 통해 신뢰도 높은 사용자 검증을 지원합니다. |
| 신고 시스템 | 부적절한 행동에 대한 사용자 신고 기능을 제공합니다. |

## 🛠️ Tech Stack

### Frontend
![React](https://img.shields.io/badge/React_18.3.1-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite_6.4.2-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind_CSS](https://img.shields.io/badge/Tailwind_CSS_4.1.12-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![MUI](https://img.shields.io/badge/MUI_7.3.5-007FFF?style=for-the-badge&logo=mui&logoColor=white)

### Backend
![Spring_Boot](https://img.shields.io/badge/Spring_Boot_3.5.0-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)
![Java](https://img.shields.io/badge/Java_17-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)
![Spring_Security](https://img.shields.io/badge/Spring_Security_6.x-6DB33F?style=for-the-badge&logo=springsecurity&logoColor=white)
![WebSocket](https://img.shields.io/badge/WebSocket_Real_Time-010101?style=for-the-badge)

### AI
![Python](https://img.shields.io/badge/Python_3.11-3776AB?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI_0.115.12-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![OpenCV](https://img.shields.io/badge/OpenCV_Computer_Vision-5C3EE8?style=for-the-badge&logo=opencv&logoColor=white)
![PaddleOCR](https://img.shields.io/badge/PaddleOCR_OCR-4B4B4B?style=for-the-badge)

### Database_&_Messaging
![PostgreSQL](https://img.shields.io/badge/PostgreSQL_15-336791?style=for-the-badge&logo=postgresql&logoColor=white)
![Redis](https://img.shields.io/badge/Redis_7.x-DC382D?style=for-the-badge&logo=redis&logoColor=white)
![RabbitMQ](https://img.shields.io/badge/RabbitMQ_3.13-FF6600?style=for-the-badge&logo=rabbitmq&logoColor=white)

### Infra
![Docker](https://img.shields.io/badge/Docker_24.x-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![Nginx](https://img.shields.io/badge/Nginx_1.27-009639?style=for-the-badge&logo=nginx&logoColor=white)
![OpenVidu](https://img.shields.io/badge/OpenVidu_2.30-1F1F1F?style=for-the-badge)

## 🗂️ ERD
![ERD](./Docs/images/MarryGoRound_ERD.png)

## 🚀 실행 가이드

### 1. 사전 요구사항
- Docker Desktop 설치
- Docker Compose 사용 가능 환경
- Node.js 18+ / pnpm
- Java 17
- Python 3.11+

### 2. 전체 서비스 실행
```bash
docker compose up -d
```

### 3. 프론트엔드 실행
```bash
cd frontend
pnpm install
pnpm dev
```

### 4. 백엔드 실행
```bash
cd backend
./gradlew bootRun
```

### 5. AI 서버 실행
```bash
cd ai-server
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 6. 접속 주소
- 프론트엔드: http://localhost:5173
- 백엔드 API: http://localhost:8080
- AI 서버: http://localhost:8000

## 📂 디렉터리 구조

```text
marry-go-round/
├── backend/
│   ├── src/main/java/
│   └── src/test/java/
├── frontend/
│   ├── src/
│   └── public/
├── ai-server/
│   ├── app/
│   ├── prompts/
│   └── tests/
├── infra/
├── scripts/
├── docs/
├── docker-compose.yml
└── README.md
```

## 🔀 Git Convention

### Git Flow
- `main`: 최종 배포 브랜치
- `develop`: 통합 개발 브랜치
- 기능/이슈 브랜치는 `develop`에서 생성 후 `develop`으로 MR
- 모든 MR은 팀원 리뷰 후 승인되면 머지

### Branch Convention
- 형식: `type/PART/이슈번호-작업내용`
- PART: `FE | BE | AI | INFRA`
- 예시: `feat/BE/96-guest-login`

### Commit Convention
- 형식: `[type] PART: 작업 내용 (S14P31A102-지라번호)`
- type: `feat | fix | docs | refactor | test | chore`
- PART: `FE | BE | AI | INFRA`
- 예시 1: `[feat] BE: 게스트 로그인 API 구현 (S14P31A102-2)`
- 예시 2: `[chore] AI: 채팅기능 Docker 설정 변경 (S14P31A102-135)`

### Merge Request Convention
- 제목 형식: `[type][PART] 작업 내용을 한국어로 작성 (S14P31A102-지라번호)`
- 예시: `[feat][BE] 게스트 로그인 API 구현 (S14P31A102-2)`

MR 본문 템플릿:

```md
## relavant issue number
- S14P31A102-000

## 어떤 이유로 MR를 하셨나요?
- [ ] feature 병합 (feature issue 번호를 남겨주세요)
- [ ] 버그 수정 (issue 번호를 남겨주세요)
- [ ] 코드 개선
- [ ] 기타 (아래에 자세한 내용 기입해주세요)

## 세부 내용
- 왜 해당 MR이 필요한지 자세하게 설명해주세요
- 세부사항을 항목으로 설명해주세요
```
