-- 테스트용 샘플 유저 8명 (남4, 여4, WEEKEND) — 비밀번호: test1234
-- 실행: docker exec -i marry-go-round-postgres psql -U marry_user -d marry_go_round < scripts/seed-test-users.sql

INSERT INTO users (id, created_at, updated_at, email, nickname, password, name, birth, gender, available_time, employment_verified, status)
VALUES
  (gen_random_uuid(), NOW(), NOW(), '1@test.com', 'user1', '$2b$10$BOtL8HNfY7wA3PD2FzSrTukDg.i4ZAadY8YEPyLxcUAApjKQP0b0C', '구서원', '1995-01-01', 'MALE',   'WEEKEND', false, 'ACTIVE'),
  (gen_random_uuid(), NOW(), NOW(), '2@test.com', 'user2', '$2b$10$BOtL8HNfY7wA3PD2FzSrTukDg.i4ZAadY8YEPyLxcUAApjKQP0b0C', '이시우', '1995-02-01', 'MALE',   'WEEKEND', false, 'ACTIVE'),
  (gen_random_uuid(), NOW(), NOW(), '3@test.com', 'user3', '$2b$10$BOtL8HNfY7wA3PD2FzSrTukDg.i4ZAadY8YEPyLxcUAApjKQP0b0C', '고상우', '1995-03-01', 'MALE',   'WEEKEND', false, 'ACTIVE'),
  (gen_random_uuid(), NOW(), NOW(), '4@test.com', 'user4', '$2b$10$BOtL8HNfY7wA3PD2FzSrTukDg.i4ZAadY8YEPyLxcUAApjKQP0b0C', '민영재', '1995-04-01', 'MALE',   'WEEKEND', false, 'ACTIVE'),
  (gen_random_uuid(), NOW(), NOW(), '5@test.com', 'user5', '$2b$10$BOtL8HNfY7wA3PD2FzSrTukDg.i4ZAadY8YEPyLxcUAApjKQP0b0C', '이단혜', '1996-01-01', 'FEMALE', 'WEEKEND', false, 'ACTIVE'),
  (gen_random_uuid(), NOW(), NOW(), '6@test.com', 'user6', '$2b$10$BOtL8HNfY7wA3PD2FzSrTukDg.i4ZAadY8YEPyLxcUAApjKQP0b0C', '박서영', '1996-02-01', 'FEMALE', 'WEEKEND', false, 'ACTIVE'),
  (gen_random_uuid(), NOW(), NOW(), '7@test.com', 'user7', '$2b$10$BOtL8HNfY7wA3PD2FzSrTukDg.i4ZAadY8YEPyLxcUAApjKQP0b0C', '하민서', '1996-03-01', 'FEMALE', 'WEEKEND', false, 'ACTIVE'),
  (gen_random_uuid(), NOW(), NOW(), '8@test.com', 'user8', '$2b$10$BOtL8HNfY7wA3PD2FzSrTukDg.i4ZAadY8YEPyLxcUAApjKQP0b0C', '양현서', '1996-04-01', 'FEMALE', 'WEEKEND', false, 'ACTIVE')
ON CONFLICT (email) DO NOTHING;
