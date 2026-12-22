-- 금액은 정수 나노달러, 시각은 Unix 밀리초입니다.
CREATE TABLE chat_meter (
  bucket TEXT PRIMARY KEY,
  used INTEGER NOT NULL CHECK (used >= 0),
  expires INTEGER NOT NULL
);
CREATE INDEX chat_meter_expiry ON chat_meter(expires);

CREATE TABLE chat_active (
  id TEXT PRIMARY KEY,
  device TEXT NOT NULL,
  ip TEXT NOT NULL,
  day TEXT NOT NULL,
  month TEXT NOT NULL,
  reset_at INTEGER NOT NULL,
  reserved INTEGER NOT NULL,
  expires INTEGER NOT NULL
);
CREATE INDEX chat_active_device ON chat_active(device, expires);
CREATE INDEX chat_active_expiry ON chat_active(expires);

-- 조건부 INSERT가 성공한 경우에만 같은 문장에서 네 한도를 함께 차감합니다.
CREATE TRIGGER chat_reserve AFTER INSERT ON chat_active BEGIN
  INSERT INTO chat_meter(bucket, used, expires) VALUES
    (NEW.device, 1, NEW.reset_at),
    (NEW.ip, 1, NEW.reset_at),
    (NEW.day, NEW.reserved, NEW.reset_at + 86400000),
    (NEW.month, NEW.reserved, NEW.reset_at + 2764800000)
  ON CONFLICT(bucket) DO UPDATE SET used = used + excluded.used;
END;

CREATE TABLE chat_answers (
  key TEXT PRIMARY KEY,
  answer TEXT NOT NULL,
  expires INTEGER NOT NULL
);
CREATE INDEX chat_answers_expiry ON chat_answers(expires);
