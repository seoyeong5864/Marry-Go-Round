-- 매칭 워커 E2E용 user_image_tags 시드 (로컬 Postgres에서 수동 실행, 약 20명)
-- RabbitMQ 본문은 matching_round_requested.sample.json 과 user_id 일치.
-- UUID 패턴: 00000000-0000-4000-8000-000000000001 ~ ...000014 (남10·여10)
-- image_id는 user_images.id와 동일한 UUID(행 PK)로 가정.
INSERT INTO user_image_tags (image_id, user_id, image_url, tags, status, error_message)
VALUES
  ('a0000000-0000-4000-8000-000000000001'::uuid, '00000000-0000-4000-8000-000000000001'::uuid, 'https://example.com/u001.jpg', '["아웃도어","감성카페"]'::jsonb, 'COMPLETED', NULL),
  ('a0000000-0000-4000-8000-000000000002'::uuid, '00000000-0000-4000-8000-000000000002'::uuid, 'https://example.com/u002.jpg', '["감성카페","반려동물"]'::jsonb, 'COMPLETED', NULL),
  ('a0000000-0000-4000-8000-000000000003'::uuid, '00000000-0000-4000-8000-000000000003'::uuid, 'https://example.com/u003.jpg', '["반려동물","미니멀리스트"]'::jsonb, 'COMPLETED', NULL),
  ('a0000000-0000-4000-8000-000000000004'::uuid, '00000000-0000-4000-8000-000000000004'::uuid, 'https://example.com/u004.jpg', '["미니멀리스트","헬스/운동"]'::jsonb, 'COMPLETED', NULL),
  ('a0000000-0000-4000-8000-000000000005'::uuid, '00000000-0000-4000-8000-000000000005'::uuid, 'https://example.com/u005.jpg', '["헬스/운동","맛집탐방"]'::jsonb, 'COMPLETED', NULL),
  ('a0000000-0000-4000-8000-000000000006'::uuid, '00000000-0000-4000-8000-000000000006'::uuid, 'https://example.com/u006.jpg', '["맛집탐방","여행"]'::jsonb, 'COMPLETED', NULL),
  ('a0000000-0000-4000-8000-000000000007'::uuid, '00000000-0000-4000-8000-000000000007'::uuid, 'https://example.com/u007.jpg', '["여행","음악/공연"]'::jsonb, 'COMPLETED', NULL),
  ('a0000000-0000-4000-8000-000000000008'::uuid, '00000000-0000-4000-8000-000000000008'::uuid, 'https://example.com/u008.jpg', '["음악/공연","패션/뷰티"]'::jsonb, 'COMPLETED', NULL),
  ('a0000000-0000-4000-8000-000000000009'::uuid, '00000000-0000-4000-8000-000000000009'::uuid, 'https://example.com/u009.jpg', '["패션/뷰티","게임/덕질"]'::jsonb, 'COMPLETED', NULL),
  ('a0000000-0000-4000-8000-00000000000a'::uuid, '00000000-0000-4000-8000-00000000000a'::uuid, 'https://example.com/u010.jpg', '["게임/덕질","아웃도어"]'::jsonb, 'COMPLETED', NULL),
  ('a0000000-0000-4000-8000-00000000000b'::uuid, '00000000-0000-4000-8000-00000000000b'::uuid, 'https://example.com/u011.jpg', '["아웃도어","여행"]'::jsonb, 'COMPLETED', NULL),
  ('a0000000-0000-4000-8000-00000000000c'::uuid, '00000000-0000-4000-8000-00000000000c'::uuid, 'https://example.com/u012.jpg', '["감성카페","맛집탐방"]'::jsonb, 'COMPLETED', NULL),
  ('a0000000-0000-4000-8000-00000000000d'::uuid, '00000000-0000-4000-8000-00000000000d'::uuid, 'https://example.com/u013.jpg', '["반려동물","음악/공연"]'::jsonb, 'COMPLETED', NULL),
  ('a0000000-0000-4000-8000-00000000000e'::uuid, '00000000-0000-4000-8000-00000000000e'::uuid, 'https://example.com/u014.jpg', '["미니멀리스트","패션/뷰티"]'::jsonb, 'COMPLETED', NULL),
  ('a0000000-0000-4000-8000-00000000000f'::uuid, '00000000-0000-4000-8000-00000000000f'::uuid, 'https://example.com/u015.jpg', '["헬스/운동","게임/덕질"]'::jsonb, 'COMPLETED', NULL),
  ('a0000000-0000-4000-8000-000000000010'::uuid, '00000000-0000-4000-8000-000000000010'::uuid, 'https://example.com/u016.jpg', '["맛집탐방","아웃도어"]'::jsonb, 'COMPLETED', NULL),
  ('a0000000-0000-4000-8000-000000000011'::uuid, '00000000-0000-4000-8000-000000000011'::uuid, 'https://example.com/u017.jpg', '["여행","감성카페"]'::jsonb, 'COMPLETED', NULL),
  ('a0000000-0000-4000-8000-000000000012'::uuid, '00000000-0000-4000-8000-000000000012'::uuid, 'https://example.com/u018.jpg', '["음악/공연","헬스/운동"]'::jsonb, 'COMPLETED', NULL),
  ('a0000000-0000-4000-8000-000000000013'::uuid, '00000000-0000-4000-8000-000000000013'::uuid, 'https://example.com/u019.jpg', '["패션/뷰티","미니멀리스트"]'::jsonb, 'COMPLETED', NULL),
  ('a0000000-0000-4000-8000-000000000014'::uuid, '00000000-0000-4000-8000-000000000014'::uuid, 'https://example.com/u020.jpg', '["게임/덕질","맛집탐방"]'::jsonb, 'COMPLETED', NULL)
ON CONFLICT (image_id) DO UPDATE SET
  user_id = EXCLUDED.user_id,
  image_url = EXCLUDED.image_url,
  tags = EXCLUDED.tags,
  status = EXCLUDED.status,
  error_message = EXCLUDED.error_message,
  updated_at = now();
