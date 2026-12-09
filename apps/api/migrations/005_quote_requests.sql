CREATE TABLE quote_requests (
  id VARCHAR2(36) NOT NULL,
  whatsapp VARCHAR2(16) NOT NULL,
  description VARCHAR2(800 CHAR) NOT NULL,
  measurement_preference VARCHAR2(5) NOT NULL,
  bust_cm NUMBER(5, 2),
  waist_cm NUMBER(5, 2),
  hip_cm NUMBER(5, 2),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT SYSTIMESTAMP NOT NULL,
  CONSTRAINT quote_requests_pk PRIMARY KEY (id),
  CONSTRAINT quote_requests_preference_ck CHECK (
    measurement_preference = 'share'
    OR (measurement_preference = 'help' AND bust_cm IS NULL AND waist_cm IS NULL AND hip_cm IS NULL)
  ),
  CONSTRAINT quote_requests_measurements_ck CHECK (bust_cm > 0 AND waist_cm > 0 AND hip_cm > 0)
);

CREATE INDEX quote_requests_created_ix ON quote_requests (created_at, id);
