-- 테스트용 유저 29명 (전원 WEEKEND) — 비밀번호: test1234
-- 실행: docker exec -i marry-go-round-postgres psql -U marry_user -d marry_go_round < scripts/seed-test-users.sql
-- UUID 패턴: 00000000-0000-4000-8000-000000000016 ~ ...00000000001d (1~8@test.com)
--            00000000-0000-4000-8000-000000000001 ~ ...000000000015 (9~29@test.com)

INSERT INTO users (id, created_at, updated_at, email, nickname, password, name, birth, gender, available_time, employment_verified, status)
VALUES
  ('00000000-0000-4000-8000-000000000016'::uuid, NOW(), NOW(), '1@test.com', 'user1', '$2b$10$BOtL8HNfY7wA3PD2FzSrTukDg.i4ZAadY8YEPyLxcUAApjKQP0b0C', '구서원', '1995-01-01', 'MALE',   'WEEKEND', false, 'ACTIVE'),
  ('00000000-0000-4000-8000-000000000017'::uuid, NOW(), NOW(), '2@test.com', 'user2', '$2b$10$BOtL8HNfY7wA3PD2FzSrTukDg.i4ZAadY8YEPyLxcUAApjKQP0b0C', '이시우', '1995-02-01', 'MALE',   'WEEKEND', false, 'ACTIVE'),
  ('00000000-0000-4000-8000-000000000018'::uuid, NOW(), NOW(), '3@test.com', 'user3', '$2b$10$BOtL8HNfY7wA3PD2FzSrTukDg.i4ZAadY8YEPyLxcUAApjKQP0b0C', '고상우', '1995-03-01', 'MALE',   'WEEKEND', false, 'ACTIVE'),
  ('00000000-0000-4000-8000-000000000019'::uuid, NOW(), NOW(), '4@test.com', 'user4', '$2b$10$BOtL8HNfY7wA3PD2FzSrTukDg.i4ZAadY8YEPyLxcUAApjKQP0b0C', '민영재', '1995-04-01', 'MALE',   'WEEKEND', false, 'ACTIVE'),
  ('00000000-0000-4000-8000-00000000001a'::uuid, NOW(), NOW(), '5@test.com', 'user5', '$2b$10$BOtL8HNfY7wA3PD2FzSrTukDg.i4ZAadY8YEPyLxcUAApjKQP0b0C', '이단혜', '1996-01-01', 'FEMALE', 'WEEKEND', false, 'ACTIVE'),
  ('00000000-0000-4000-8000-00000000001b'::uuid, NOW(), NOW(), '6@test.com', 'user6', '$2b$10$BOtL8HNfY7wA3PD2FzSrTukDg.i4ZAadY8YEPyLxcUAApjKQP0b0C', '박서영', '1996-02-01', 'FEMALE', 'WEEKEND', false, 'ACTIVE'),
  ('00000000-0000-4000-8000-00000000001c'::uuid, NOW(), NOW(), '7@test.com', 'user7', '$2b$10$BOtL8HNfY7wA3PD2FzSrTukDg.i4ZAadY8YEPyLxcUAApjKQP0b0C', '하민서', '1996-03-01', 'FEMALE', 'WEEKEND', false, 'ACTIVE'),
  ('00000000-0000-4000-8000-00000000001d'::uuid, NOW(), NOW(), '8@test.com', 'user8', '$2b$10$BOtL8HNfY7wA3PD2FzSrTukDg.i4ZAadY8YEPyLxcUAApjKQP0b0C', '양현서', '1996-04-01', 'FEMALE', 'WEEKEND', false, 'ACTIVE')
ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email, updated_at = NOW();

-- AI 매칭 E2E용 고정 UUID 유저 21명 (남11·여10, WEEKEND) — seed_matching_user_image_tags.sql 과 user_id 일치
-- UUID 패턴: 00000000-0000-4000-8000-000000000001 ~ ...000015, 이메일: 9@test.com ~ 29@test.com
INSERT INTO users (id, created_at, updated_at, email, nickname, password, name, birth, gender, available_time, employment_verified, status)
VALUES
  ('00000000-0000-4000-8000-000000000001'::uuid, NOW(), NOW(), '9@test.com',  'user9',  '$2b$10$BOtL8HNfY7wA3PD2FzSrTukDg.i4ZAadY8YEPyLxcUAApjKQP0b0C', '이준서', '1995-01-01', 'MALE',   'WEEKEND', false, 'ACTIVE'),
  ('00000000-0000-4000-8000-000000000002'::uuid, NOW(), NOW(), '10@test.com', 'user10', '$2b$10$BOtL8HNfY7wA3PD2FzSrTukDg.i4ZAadY8YEPyLxcUAApjKQP0b0C', '박도윤', '1995-02-01', 'MALE',   'WEEKEND', false, 'ACTIVE'),
  ('00000000-0000-4000-8000-000000000003'::uuid, NOW(), NOW(), '11@test.com', 'user11', '$2b$10$BOtL8HNfY7wA3PD2FzSrTukDg.i4ZAadY8YEPyLxcUAApjKQP0b0C', '최성민', '1995-03-01', 'MALE',   'WEEKEND', false, 'ACTIVE'),
  ('00000000-0000-4000-8000-000000000004'::uuid, NOW(), NOW(), '12@test.com', 'user12', '$2b$10$BOtL8HNfY7wA3PD2FzSrTukDg.i4ZAadY8YEPyLxcUAApjKQP0b0C', '김지호', '1995-04-01', 'MALE',   'WEEKEND', false, 'ACTIVE'),
  ('00000000-0000-4000-8000-000000000005'::uuid, NOW(), NOW(), '13@test.com', 'user13', '$2b$10$BOtL8HNfY7wA3PD2FzSrTukDg.i4ZAadY8YEPyLxcUAApjKQP0b0C', '강민준', '1995-05-01', 'MALE',   'WEEKEND', false, 'ACTIVE'),
  ('00000000-0000-4000-8000-000000000006'::uuid, NOW(), NOW(), '14@test.com', 'user14', '$2b$10$BOtL8HNfY7wA3PD2FzSrTukDg.i4ZAadY8YEPyLxcUAApjKQP0b0C', '윤서준', '1995-06-01', 'MALE',   'WEEKEND', false, 'ACTIVE'),
  ('00000000-0000-4000-8000-000000000007'::uuid, NOW(), NOW(), '15@test.com', 'user15', '$2b$10$BOtL8HNfY7wA3PD2FzSrTukDg.i4ZAadY8YEPyLxcUAApjKQP0b0C', '장우진', '1995-07-01', 'MALE',   'WEEKEND', false, 'ACTIVE'),
  ('00000000-0000-4000-8000-000000000008'::uuid, NOW(), NOW(), '16@test.com', 'user16', '$2b$10$BOtL8HNfY7wA3PD2FzSrTukDg.i4ZAadY8YEPyLxcUAApjKQP0b0C', '오시혁', '1995-08-01', 'MALE',   'WEEKEND', false, 'ACTIVE'),
  ('00000000-0000-4000-8000-000000000009'::uuid, NOW(), NOW(), '17@test.com', 'user17', '$2b$10$BOtL8HNfY7wA3PD2FzSrTukDg.i4ZAadY8YEPyLxcUAApjKQP0b0C', '임태양', '1995-09-01', 'MALE',   'WEEKEND', false, 'ACTIVE'),
  ('00000000-0000-4000-8000-00000000000a'::uuid, NOW(), NOW(), '18@test.com', 'user18', '$2b$10$BOtL8HNfY7wA3PD2FzSrTukDg.i4ZAadY8YEPyLxcUAApjKQP0b0C', '한동현', '1995-10-01', 'MALE',   'WEEKEND', false, 'ACTIVE'),
  ('00000000-0000-4000-8000-00000000000b'::uuid, NOW(), NOW(), '19@test.com', 'user19', '$2b$10$BOtL8HNfY7wA3PD2FzSrTukDg.i4ZAadY8YEPyLxcUAApjKQP0b0C', '정나연', '1996-01-01', 'FEMALE', 'WEEKEND', false, 'ACTIVE'),
  ('00000000-0000-4000-8000-00000000000c'::uuid, NOW(), NOW(), '20@test.com', 'user20', '$2b$10$BOtL8HNfY7wA3PD2FzSrTukDg.i4ZAadY8YEPyLxcUAApjKQP0b0C', '손하은', '1996-02-01', 'FEMALE', 'WEEKEND', false, 'ACTIVE'),
  ('00000000-0000-4000-8000-00000000000d'::uuid, NOW(), NOW(), '21@test.com', 'user21', '$2b$10$BOtL8HNfY7wA3PD2FzSrTukDg.i4ZAadY8YEPyLxcUAApjKQP0b0C', '배지유', '1996-03-01', 'FEMALE', 'WEEKEND', false, 'ACTIVE'),
  ('00000000-0000-4000-8000-00000000000e'::uuid, NOW(), NOW(), '22@test.com', 'user22', '$2b$10$BOtL8HNfY7wA3PD2FzSrTukDg.i4ZAadY8YEPyLxcUAApjKQP0b0C', '류수아', '1996-04-01', 'FEMALE', 'WEEKEND', false, 'ACTIVE'),
  ('00000000-0000-4000-8000-00000000000f'::uuid, NOW(), NOW(), '23@test.com', 'user23', '$2b$10$BOtL8HNfY7wA3PD2FzSrTukDg.i4ZAadY8YEPyLxcUAApjKQP0b0C', '권아린', '1996-05-01', 'FEMALE', 'WEEKEND', false, 'ACTIVE'),
  ('00000000-0000-4000-8000-000000000010'::uuid, NOW(), NOW(), '24@test.com', 'user24', '$2b$10$BOtL8HNfY7wA3PD2FzSrTukDg.i4ZAadY8YEPyLxcUAApjKQP0b0C', '황보람', '1996-06-01', 'FEMALE', 'WEEKEND', false, 'ACTIVE'),
  ('00000000-0000-4000-8000-000000000011'::uuid, NOW(), NOW(), '25@test.com', 'user25', '$2b$10$BOtL8HNfY7wA3PD2FzSrTukDg.i4ZAadY8YEPyLxcUAApjKQP0b0C', '문채원', '1996-07-01', 'FEMALE', 'WEEKEND', false, 'ACTIVE'),
  ('00000000-0000-4000-8000-000000000012'::uuid, NOW(), NOW(), '26@test.com', 'user26', '$2b$10$BOtL8HNfY7wA3PD2FzSrTukDg.i4ZAadY8YEPyLxcUAApjKQP0b0C', '심예진', '1996-08-01', 'FEMALE', 'WEEKEND', false, 'ACTIVE'),
  ('00000000-0000-4000-8000-000000000013'::uuid, NOW(), NOW(), '27@test.com', 'user27', '$2b$10$BOtL8HNfY7wA3PD2FzSrTukDg.i4ZAadY8YEPyLxcUAApjKQP0b0C', '노지은', '1996-09-01', 'FEMALE', 'WEEKEND', false, 'ACTIVE'),
  ('00000000-0000-4000-8000-000000000014'::uuid, NOW(), NOW(), '28@test.com', 'user28', '$2b$10$BOtL8HNfY7wA3PD2FzSrTukDg.i4ZAadY8YEPyLxcUAApjKQP0b0C', '서민아', '1996-10-01', 'FEMALE', 'WEEKEND', false, 'ACTIVE'),
  ('00000000-0000-4000-8000-000000000015'::uuid, NOW(), NOW(), '29@test.com', 'user29', '$2b$10$BOtL8HNfY7wA3PD2FzSrTukDg.i4ZAadY8YEPyLxcUAApjKQP0b0C', '홍태구', '1997-01-01', 'MALE',   'WEEKEND', false, 'ACTIVE'),
  ('00000000-0000-4000-8000-00000000001e'::uuid, NOW(), NOW(), '30@test.com', 'user30', '$2b$10$BOtL8HNfY7wA3PD2FzSrTukDg.i4ZAadY8YEPyLxcUAApjKQP0b0C', '김노태그', '1997-02-01', 'MALE',   'WEEKEND', false, 'ACTIVE')
ON CONFLICT (email) DO NOTHING;
