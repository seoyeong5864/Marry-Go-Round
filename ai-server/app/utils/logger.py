import logging
import os
from logging.handlers import RotatingFileHandler

# 로그 저장할 폴더 생성
LOG_DIR = "logs"
LOG_FILE = os.path.join(LOG_DIR, "app.log")
os.makedirs(LOG_DIR, exist_ok=True)

# 로거 생성 및 기본 레벨 설정
logger = logging.getLogger("marry-go-round-ai")
logger.setLevel(logging.INFO)  # INFO 이상만 출력/저장
logger.propagate = True

# # --- 핸들러 중복 방지 (이미 핸들러가 있다면 추가하지 않음) ---
# if not logger.handlers:
#     # 파일 출력 핸들러
#     # 로그 포맷
#     log_format = logging.Formatter('%(asctime)s - %(name)s - %(levelname)s - %(message)s')

#     # 파일이 너무 커지는 걸 방지하기 위해 5MB마다 파일을 새로 만듭니다. (최대 5개 유지)
#     file_handler = RotatingFileHandler(
#         LOG_FILE, maxBytes=5*1024*1024, backupCount=5, encoding='utf-8'
#     )
#     file_handler.setFormatter(log_format)
#     logger.addHandler(file_handler)