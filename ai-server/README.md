# AI Server (FastAPI)

## 1) 환경 준비
```bash
cd ai-server
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

## 2) 환경변수
```bash
cp .env.example .env
```

## 3) 로컬 실행
```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

## 4) 확인 URL
- `GET /`  
- `GET /api/v1/health`
- `GET /api/v1/ping`

## 5) 도커 실행
```bash
docker build -t marry-go-round-ai:local .
docker run --rm -p 8000:8000 --name marry-go-round-ai marry-go-round-ai:local
```
