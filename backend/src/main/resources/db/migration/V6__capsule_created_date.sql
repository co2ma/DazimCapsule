-- 기존 캡슐의 생성일은 알 수 없으므로 신규 행에만 기본값을 적용한다.
ALTER TABLE capsule_link ADD COLUMN created_date DATE;
ALTER TABLE capsule_link ALTER COLUMN created_date
    SET DEFAULT ((CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Seoul')::date);
