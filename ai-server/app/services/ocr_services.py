import re
import os
import cv2
import numpy as np
import torch
import paddle
from PIL import Image
from ultralytics import YOLO
from paddleocr import PaddleOCR
import gc
# 로그
from app.utils.logger import logger


# 서버 시작 시 모델 로드
# YOLO 모델
YOLO_MODEL_PATH = r"app/assets/ocr_model/weights/best.pt"
YOLO_MODEL = YOLO(YOLO_MODEL_PATH)

# OCR 모델
OCR_ENGINE = PaddleOCR(lang='korean', use_gpu=False, show_log=False)



def mask_id_number(text):
    """
    주민번호 중 필요한 부분만 추출하는 로직
    """
    if '-' in text:
        parts = text.split('-')
        prefix = parts[0]
        suffix = parts[1][0]
        if suffix == '3':
            suffix = '1'  # 남자 : 1
        elif suffix == '4':
            suffix = '2'  # 여자 : 2
        # if len(suffix) > 0:
        #     return f"{prefix}-{suffix[0]}{'*' * (len(suffix) - 1)}"
    return (prefix, suffix)

def clean_name(text):
    """
    인식한 이름 정리
    - 한글만 인식되도록 정리
    """
    # 1. 한글(가-힣)만 추출하여 리스트로 만듦
    # 이렇게 하면 괄호, 한자, 숫자, 공백이 모두 걸러집니다.
    hangul_parts = re.findall(r'[가-힣]+', text)
    
    # 2. 추출된 한글 조각들을 다시 합침
    cleaned = "".join(hangul_parts)
    
    return cleaned

def run_ocr(image_bytes):
    try:
        # logger.info("ocr 시작")
        # 1. 업로드된 파일을 읽어서 이미지 변환
        nparr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

        if img is None:
            logger.error("이미지 없음")
            return None
            # raise ValueError("Invalid Image")

        # 2. YOLO 진행
        results = YOLO_MODEL.predict(source=img, conf=0.5, imgsz=1024, verbose=False)
        extracted_data = {"name": "", "birthday": "", "sex": ""}
        # logger.info("YOLO 진행")
        
        for r in results:
            for box in r.boxes:
                cls_name = YOLO_MODEL.names[int(box.cls[0])]
                if cls_name in ["name", "id_number"]:
                    x1, y1, x2, y2 = map(int, box.xyxy[0].tolist())
                    crop = img[y1:y2, x1:x2]
                    
                    # 3. OCR 인식
                    ocr_res = OCR_ENGINE.ocr(crop, cls=False)
                    # logger.info(f"{cls_name} OCR 인식 시작")
                    if ocr_res and ocr_res[0]:
                        text = "".join([line[1][0] for line in ocr_res[0]])

                        if cls_name == "name":
                            extracted_data["name"] = clean_name(text)

                        elif cls_name == "id_number":
                            extracted_data["birthday"], extracted_data["sex"] = mask_id_number(text) # 원본 저장 후 나중에 파싱
                        
        return extracted_data
    except Exception as e:
        # logger.error(f"OCR 인식 실패 : {str(e)}")
        return None