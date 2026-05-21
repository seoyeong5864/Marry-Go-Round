# S14P31A102 - Marry Go Round

## Git Convention

### 1. Git Flow
- `main`: 최종 배포 브랜치
- `develop`: 통합 개발 브랜치
- 기능/이슈 브랜치는 `develop`에서 생성 후 `develop`으로 MR
- 모든 MR은 팀원 리뷰 후 승인되면 머지

### 2. Branch Convention
- 형식: `type/PART/이슈번호-작업내용`
- PART: `FE | BE | AI | INFRA`
- 예시: `feat/BE/96-guest-login`

### 3. Commit Convention
- 형식: `[type] PART: 작업 내용 (S14P31A102-지라번호)`
- type: `feat | fix | docs | refactor | test | chore`
- PART: `FE | BE | AI | INFRA`
- 예시 1: `[feat] BE: 게스트 로그인 API 구현 (S14P31A102-2)`
- 예시 2: `[chore] AI: 채팅기능 Docker 설정 변경 (S14P31A102-135)`

### 4. Merge Request Convention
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
