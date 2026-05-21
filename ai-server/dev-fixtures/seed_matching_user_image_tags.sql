-- 매칭 E2E 목업 시드 — 8명(남4·여4) 1세션 확정용
-- DBeaver 등에서 스크립트 전체 실행 후, 맨 아래 SELECT 의 date 로 matching/trigger 호출
--
-- user_id: ...0001~0004 (MALE), ...000b~000e (FEMALE)
-- image_id: a000...0001~0004, a000...000b~000e
-- 로그인: 9@test.com~12@test.com, 19@test.com~22@test.com / 비밀번호 test1234

-- ---------------------------------------------------------------------------
-- 1) 기존 목업·배치 잔여 데이터 정리 (001~014 구간 — 예전 20명 시드 포함)
-- ---------------------------------------------------------------------------
WITH mock_users AS (
  SELECT unnest(ARRAY[
    '00000000-0000-4000-8000-000000000001'::uuid,
    '00000000-0000-4000-8000-000000000002'::uuid,
    '00000000-0000-4000-8000-000000000003'::uuid,
    '00000000-0000-4000-8000-000000000004'::uuid,
    '00000000-0000-4000-8000-000000000005'::uuid,
    '00000000-0000-4000-8000-000000000006'::uuid,
    '00000000-0000-4000-8000-000000000007'::uuid,
    '00000000-0000-4000-8000-000000000008'::uuid,
    '00000000-0000-4000-8000-000000000009'::uuid,
    '00000000-0000-4000-8000-00000000000a'::uuid,
    '00000000-0000-4000-8000-00000000000b'::uuid,
    '00000000-0000-4000-8000-00000000000c'::uuid,
    '00000000-0000-4000-8000-00000000000d'::uuid,
    '00000000-0000-4000-8000-00000000000e'::uuid,
    '00000000-0000-4000-8000-00000000000f'::uuid,
    '00000000-0000-4000-8000-000000000010'::uuid,
    '00000000-0000-4000-8000-000000000011'::uuid,
    '00000000-0000-4000-8000-000000000012'::uuid,
    '00000000-0000-4000-8000-000000000013'::uuid,
    '00000000-0000-4000-8000-000000000014'::uuid
  ]) AS user_id
),
mock_sessions AS (
  SELECT DISTINCT sp.session_id AS id
  FROM session_participants sp
  INNER JOIN mock_users mu ON mu.user_id = sp.user_id
  WHERE sp.session_id IS NOT NULL
)
DELETE FROM chat_messages
WHERE chat_room_id IN (
  SELECT cr.id FROM chat_rooms cr WHERE cr.session_id IN (SELECT id FROM mock_sessions)
);

WITH mock_users AS (
  SELECT unnest(ARRAY[
    '00000000-0000-4000-8000-000000000001'::uuid,
    '00000000-0000-4000-8000-000000000002'::uuid,
    '00000000-0000-4000-8000-000000000003'::uuid,
    '00000000-0000-4000-8000-000000000004'::uuid,
    '00000000-0000-4000-8000-000000000005'::uuid,
    '00000000-0000-4000-8000-000000000006'::uuid,
    '00000000-0000-4000-8000-000000000007'::uuid,
    '00000000-0000-4000-8000-000000000008'::uuid,
    '00000000-0000-4000-8000-000000000009'::uuid,
    '00000000-0000-4000-8000-00000000000a'::uuid,
    '00000000-0000-4000-8000-00000000000b'::uuid,
    '00000000-0000-4000-8000-00000000000c'::uuid,
    '00000000-0000-4000-8000-00000000000d'::uuid,
    '00000000-0000-4000-8000-00000000000e'::uuid,
    '00000000-0000-4000-8000-00000000000f'::uuid,
    '00000000-0000-4000-8000-000000000010'::uuid,
    '00000000-0000-4000-8000-000000000011'::uuid,
    '00000000-0000-4000-8000-000000000012'::uuid,
    '00000000-0000-4000-8000-000000000013'::uuid,
    '00000000-0000-4000-8000-000000000014'::uuid
  ]) AS user_id
),
mock_sessions AS (
  SELECT DISTINCT sp.session_id AS id
  FROM session_participants sp
  INNER JOIN mock_users mu ON mu.user_id = sp.user_id
  WHERE sp.session_id IS NOT NULL
)
DELETE FROM chat_rooms WHERE session_id IN (SELECT id FROM mock_sessions);

WITH mock_users AS (
  SELECT unnest(ARRAY[
    '00000000-0000-4000-8000-000000000001'::uuid,
    '00000000-0000-4000-8000-000000000002'::uuid,
    '00000000-0000-4000-8000-000000000003'::uuid,
    '00000000-0000-4000-8000-000000000004'::uuid,
    '00000000-0000-4000-8000-000000000005'::uuid,
    '00000000-0000-4000-8000-000000000006'::uuid,
    '00000000-0000-4000-8000-000000000007'::uuid,
    '00000000-0000-4000-8000-000000000008'::uuid,
    '00000000-0000-4000-8000-000000000009'::uuid,
    '00000000-0000-4000-8000-00000000000a'::uuid,
    '00000000-0000-4000-8000-00000000000b'::uuid,
    '00000000-0000-4000-8000-00000000000c'::uuid,
    '00000000-0000-4000-8000-00000000000d'::uuid,
    '00000000-0000-4000-8000-00000000000e'::uuid,
    '00000000-0000-4000-8000-00000000000f'::uuid,
    '00000000-0000-4000-8000-000000000010'::uuid,
    '00000000-0000-4000-8000-000000000011'::uuid,
    '00000000-0000-4000-8000-000000000012'::uuid,
    '00000000-0000-4000-8000-000000000013'::uuid,
    '00000000-0000-4000-8000-000000000014'::uuid
  ]) AS user_id
),
mock_sessions AS (
  SELECT DISTINCT sp.session_id AS id
  FROM session_participants sp
  INNER JOIN mock_users mu ON mu.user_id = sp.user_id
  WHERE sp.session_id IS NOT NULL
)
DELETE FROM votes WHERE session_id IN (SELECT id FROM mock_sessions);

WITH mock_users AS (
  SELECT unnest(ARRAY[
    '00000000-0000-4000-8000-000000000001'::uuid,
    '00000000-0000-4000-8000-000000000002'::uuid,
    '00000000-0000-4000-8000-000000000003'::uuid,
    '00000000-0000-4000-8000-000000000004'::uuid,
    '00000000-0000-4000-8000-000000000005'::uuid,
    '00000000-0000-4000-8000-000000000006'::uuid,
    '00000000-0000-4000-8000-000000000007'::uuid,
    '00000000-0000-4000-8000-000000000008'::uuid,
    '00000000-0000-4000-8000-000000000009'::uuid,
    '00000000-0000-4000-8000-00000000000a'::uuid,
    '00000000-0000-4000-8000-00000000000b'::uuid,
    '00000000-0000-4000-8000-00000000000c'::uuid,
    '00000000-0000-4000-8000-00000000000d'::uuid,
    '00000000-0000-4000-8000-00000000000e'::uuid,
    '00000000-0000-4000-8000-00000000000f'::uuid,
    '00000000-0000-4000-8000-000000000010'::uuid,
    '00000000-0000-4000-8000-000000000011'::uuid,
    '00000000-0000-4000-8000-000000000012'::uuid,
    '00000000-0000-4000-8000-000000000013'::uuid,
    '00000000-0000-4000-8000-000000000014'::uuid
  ]) AS user_id
),
mock_sessions AS (
  SELECT DISTINCT sp.session_id AS id
  FROM session_participants sp
  INNER JOIN mock_users mu ON mu.user_id = sp.user_id
  WHERE sp.session_id IS NOT NULL
)
DELETE FROM reports WHERE session_id IN (SELECT id FROM mock_sessions);

WITH mock_users AS (
  SELECT unnest(ARRAY[
    '00000000-0000-4000-8000-000000000001'::uuid,
    '00000000-0000-4000-8000-000000000002'::uuid,
    '00000000-0000-4000-8000-000000000003'::uuid,
    '00000000-0000-4000-8000-000000000004'::uuid,
    '00000000-0000-4000-8000-000000000005'::uuid,
    '00000000-0000-4000-8000-000000000006'::uuid,
    '00000000-0000-4000-8000-000000000007'::uuid,
    '00000000-0000-4000-8000-000000000008'::uuid,
    '00000000-0000-4000-8000-000000000009'::uuid,
    '00000000-0000-4000-8000-00000000000a'::uuid,
    '00000000-0000-4000-8000-00000000000b'::uuid,
    '00000000-0000-4000-8000-00000000000c'::uuid,
    '00000000-0000-4000-8000-00000000000d'::uuid,
    '00000000-0000-4000-8000-00000000000e'::uuid,
    '00000000-0000-4000-8000-00000000000f'::uuid,
    '00000000-0000-4000-8000-000000000010'::uuid,
    '00000000-0000-4000-8000-000000000011'::uuid,
    '00000000-0000-4000-8000-000000000012'::uuid,
    '00000000-0000-4000-8000-000000000013'::uuid,
    '00000000-0000-4000-8000-000000000014'::uuid
  ]) AS user_id
),
mock_sessions AS (
  SELECT DISTINCT sp.session_id AS id
  FROM session_participants sp
  INNER JOIN mock_users mu ON mu.user_id = sp.user_id
  WHERE sp.session_id IS NOT NULL
)
DELETE FROM sessions WHERE id IN (SELECT id FROM mock_sessions);

DELETE FROM session_participants
WHERE user_id IN (
  '00000000-0000-4000-8000-000000000001'::uuid,
  '00000000-0000-4000-8000-000000000002'::uuid,
  '00000000-0000-4000-8000-000000000003'::uuid,
  '00000000-0000-4000-8000-000000000004'::uuid,
  '00000000-0000-4000-8000-000000000005'::uuid,
  '00000000-0000-4000-8000-000000000006'::uuid,
  '00000000-0000-4000-8000-000000000007'::uuid,
  '00000000-0000-4000-8000-000000000008'::uuid,
  '00000000-0000-4000-8000-000000000009'::uuid,
  '00000000-0000-4000-8000-00000000000a'::uuid,
  '00000000-0000-4000-8000-00000000000b'::uuid,
  '00000000-0000-4000-8000-00000000000c'::uuid,
  '00000000-0000-4000-8000-00000000000d'::uuid,
  '00000000-0000-4000-8000-00000000000e'::uuid,
  '00000000-0000-4000-8000-00000000000f'::uuid,
  '00000000-0000-4000-8000-000000000010'::uuid,
  '00000000-0000-4000-8000-000000000011'::uuid,
  '00000000-0000-4000-8000-000000000012'::uuid,
  '00000000-0000-4000-8000-000000000013'::uuid,
  '00000000-0000-4000-8000-000000000014'::uuid
);

DELETE FROM user_image_tags
WHERE user_id IN (
  '00000000-0000-4000-8000-000000000001'::uuid,
  '00000000-0000-4000-8000-000000000002'::uuid,
  '00000000-0000-4000-8000-000000000003'::uuid,
  '00000000-0000-4000-8000-000000000004'::uuid,
  '00000000-0000-4000-8000-000000000005'::uuid,
  '00000000-0000-4000-8000-000000000006'::uuid,
  '00000000-0000-4000-8000-000000000007'::uuid,
  '00000000-0000-4000-8000-000000000008'::uuid,
  '00000000-0000-4000-8000-000000000009'::uuid,
  '00000000-0000-4000-8000-00000000000a'::uuid,
  '00000000-0000-4000-8000-00000000000b'::uuid,
  '00000000-0000-4000-8000-00000000000c'::uuid,
  '00000000-0000-4000-8000-00000000000d'::uuid,
  '00000000-0000-4000-8000-00000000000e'::uuid,
  '00000000-0000-4000-8000-00000000000f'::uuid,
  '00000000-0000-4000-8000-000000000010'::uuid,
  '00000000-0000-4000-8000-000000000011'::uuid,
  '00000000-0000-4000-8000-000000000012'::uuid,
  '00000000-0000-4000-8000-000000000013'::uuid,
  '00000000-0000-4000-8000-000000000014'::uuid
);

-- ---------------------------------------------------------------------------
-- 2) users 8명 (남4·여4, 비밀번호 test1234)
-- ---------------------------------------------------------------------------
INSERT INTO users (id, created_at, updated_at, email, nickname, password, name, birth, gender, available_time, employment_verified, status)
VALUES
  ('00000000-0000-4000-8000-000000000001'::uuid, NOW(), NOW(), '9@test.com',  'user9',  '$2b$10$BOtL8HNfY7wA3PD2FzSrTukDg.i4ZAadY8YEPyLxcUAApjKQP0b0C', '이준서', '1995-01-01', 'MALE',   'WEEKEND', false, 'ACTIVE'),
  ('00000000-0000-4000-8000-000000000002'::uuid, NOW(), NOW(), '10@test.com', 'user10', '$2b$10$BOtL8HNfY7wA3PD2FzSrTukDg.i4ZAadY8YEPyLxcUAApjKQP0b0C', '박도윤', '1995-02-01', 'MALE',   'WEEKEND', false, 'ACTIVE'),
  ('00000000-0000-4000-8000-000000000003'::uuid, NOW(), NOW(), '11@test.com', 'user11', '$2b$10$BOtL8HNfY7wA3PD2FzSrTukDg.i4ZAadY8YEPyLxcUAApjKQP0b0C', '최성민', '1995-03-01', 'MALE',   'WEEKEND', false, 'ACTIVE'),
  ('00000000-0000-4000-8000-000000000004'::uuid, NOW(), NOW(), '12@test.com', 'user12', '$2b$10$BOtL8HNfY7wA3PD2FzSrTukDg.i4ZAadY8YEPyLxcUAApjKQP0b0C', '김지호', '1995-04-01', 'MALE',   'WEEKEND', false, 'ACTIVE'),
  ('00000000-0000-4000-8000-00000000000b'::uuid, NOW(), NOW(), '19@test.com', 'user19', '$2b$10$BOtL8HNfY7wA3PD2FzSrTukDg.i4ZAadY8YEPyLxcUAApjKQP0b0C', '정나연', '1996-01-01', 'FEMALE', 'WEEKEND', false, 'ACTIVE'),
  ('00000000-0000-4000-8000-00000000000c'::uuid, NOW(), NOW(), '20@test.com', 'user20', '$2b$10$BOtL8HNfY7wA3PD2FzSrTukDg.i4ZAadY8YEPyLxcUAApjKQP0b0C', '손하은', '1996-02-01', 'FEMALE', 'WEEKEND', false, 'ACTIVE'),
  ('00000000-0000-4000-8000-00000000000d'::uuid, NOW(), NOW(), '21@test.com', 'user21', '$2b$10$BOtL8HNfY7wA3PD2FzSrTukDg.i4ZAadY8YEPyLxcUAApjKQP0b0C', '배지유', '1996-03-01', 'FEMALE', 'WEEKEND', false, 'ACTIVE'),
  ('00000000-0000-4000-8000-00000000000e'::uuid, NOW(), NOW(), '22@test.com', 'user22', '$2b$10$BOtL8HNfY7wA3PD2FzSrTukDg.i4ZAadY8YEPyLxcUAApjKQP0b0C', '류수아', '1996-04-01', 'FEMALE', 'WEEKEND', false, 'ACTIVE')
ON CONFLICT (id) DO UPDATE SET
  email = EXCLUDED.email,
  nickname = EXCLUDED.nickname,
  gender = EXCLUDED.gender,
  available_time = EXCLUDED.available_time,
  status = EXCLUDED.status,
  updated_at = NOW();

-- ---------------------------------------------------------------------------
-- 3) user_image_tags 8명 (COMPLETED, 유사 태그로 1그룹 형성 유도)
-- ---------------------------------------------------------------------------
INSERT INTO user_image_tags (image_id, user_id, image_url, tags, status, error_message)
VALUES
  ('a0000000-0000-4000-8000-000000000001'::uuid, '00000000-0000-4000-8000-000000000001'::uuid, 'https://example.com/m01.jpg', '["아웃도어","감성카페"]'::jsonb, 'COMPLETED', NULL),
  ('a0000000-0000-4000-8000-000000000002'::uuid, '00000000-0000-4000-8000-000000000002'::uuid, 'https://example.com/m02.jpg', '["아웃도어","감성카페"]'::jsonb, 'COMPLETED', NULL),
  ('a0000000-0000-4000-8000-000000000003'::uuid, '00000000-0000-4000-8000-000000000003'::uuid, 'https://example.com/m03.jpg', '["아웃도어","여행"]'::jsonb, 'COMPLETED', NULL),
  ('a0000000-0000-4000-8000-000000000004'::uuid, '00000000-0000-4000-8000-000000000004'::uuid, 'https://example.com/m04.jpg', '["감성카페","여행"]'::jsonb, 'COMPLETED', NULL),
  ('a0000000-0000-4000-8000-00000000000b'::uuid, '00000000-0000-4000-8000-00000000000b'::uuid, 'https://example.com/f01.jpg', '["아웃도어","감성카페"]'::jsonb, 'COMPLETED', NULL),
  ('a0000000-0000-4000-8000-00000000000c'::uuid, '00000000-0000-4000-8000-00000000000c'::uuid, 'https://example.com/f02.jpg', '["아웃도어","맛집탐방"]'::jsonb, 'COMPLETED', NULL),
  ('a0000000-0000-4000-8000-00000000000d'::uuid, '00000000-0000-4000-8000-00000000000d'::uuid, 'https://example.com/f03.jpg', '["감성카페","맛집탐방"]'::jsonb, 'COMPLETED', NULL),
  ('a0000000-0000-4000-8000-00000000000e'::uuid, '00000000-0000-4000-8000-00000000000e'::uuid, 'https://example.com/f04.jpg', '["여행","맛집탐방"]'::jsonb, 'COMPLETED', NULL)
ON CONFLICT (image_id) DO UPDATE SET
  user_id = EXCLUDED.user_id,
  image_url = EXCLUDED.image_url,
  tags = EXCLUDED.tags,
  status = EXCLUDED.status,
  error_message = EXCLUDED.error_message,
  updated_at = now();

-- ---------------------------------------------------------------------------
-- 4) session_participants 8명 (APPLIED, pool=WEEKEND, scheduled_date=다음 토요일)
-- ---------------------------------------------------------------------------
WITH next_weekend AS (
  SELECT CASE
    WHEN EXTRACT(DOW FROM CURRENT_DATE) = 6 THEN CURRENT_DATE + 7
    ELSE CURRENT_DATE + ((6 - EXTRACT(DOW FROM CURRENT_DATE)::int + 7) % 7)
  END AS scheduled_date
)
INSERT INTO session_participants (
  id, created_at, updated_at, user_id, session_id, status, applied_at, cancelled_at, pool, scheduled_date, deadline
)
SELECT
  gen_random_uuid(),
  NOW(),
  NOW(),
  u.user_id,
  NULL,
  'APPLIED',
  NOW(),
  NULL,
  'WEEKEND',
  nw.scheduled_date,
  (nw.scheduled_date - INTERVAL '2 days')::timestamp + TIME '23:59:00'
FROM (
  VALUES
    ('00000000-0000-4000-8000-000000000001'::uuid),
    ('00000000-0000-4000-8000-000000000002'::uuid),
    ('00000000-0000-4000-8000-000000000003'::uuid),
    ('00000000-0000-4000-8000-000000000004'::uuid),
    ('00000000-0000-4000-8000-00000000000b'::uuid),
    ('00000000-0000-4000-8000-00000000000c'::uuid),
    ('00000000-0000-4000-8000-00000000000d'::uuid),
    ('00000000-0000-4000-8000-00000000000e'::uuid)
) AS u(user_id)
CROSS JOIN next_weekend nw;

-- trigger API date 파라미터 확인용
WITH next_weekend AS (
  SELECT CASE
    WHEN EXTRACT(DOW FROM CURRENT_DATE) = 6 THEN CURRENT_DATE + 7
    ELSE CURRENT_DATE + ((6 - EXTRACT(DOW FROM CURRENT_DATE)::int + 7) % 7)
  END AS scheduled_date
)
SELECT 'WEEKEND' AS pool, scheduled_date
FROM next_weekend;
