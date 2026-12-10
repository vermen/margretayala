CREATE TABLE order_advance_reports (
  id varchar(36) PRIMARY KEY,
  order_id varchar(36) NOT NULL REFERENCES orders (id),
  source varchar(20) NOT NULL,
  created_by_staff_id varchar(36) REFERENCES staff_accounts (id),
  amount_cop bigint NOT NULL CHECK (amount_cop BETWEEN 1 AND 999999999999),
  paid_date varchar(10) NOT NULL CHECK (paid_date ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'),
  method varchar(20) NOT NULL CHECK (method IN ('cash', 'bank_transfer', 'digital_wallet', 'other')),
  created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  submission_key varchar(36) NOT NULL,
  status varchar(20) NOT NULL DEFAULT 'pending',
  reviewed_by_staff_id varchar(36) REFERENCES staff_accounts (id),
  reviewed_at timestamptz,
  rejection_reason varchar(500),
  advance_id varchar(36),
  CONSTRAINT advance_reports_advance_fk FOREIGN KEY (order_id, advance_id) REFERENCES order_advances (order_id, id),
  CONSTRAINT advance_reports_submission_uq UNIQUE (order_id, source, submission_key),
  CONSTRAINT advance_reports_source_ck CHECK (
    (source = 'client_link' AND created_by_staff_id IS NULL)
    OR (source = 'staff' AND created_by_staff_id IS NOT NULL)
  ),
  CONSTRAINT advance_reports_resolution_ck CHECK (
    (status = 'pending' AND reviewed_by_staff_id IS NULL AND reviewed_at IS NULL
      AND rejection_reason IS NULL AND advance_id IS NULL)
    OR (status = 'confirmed' AND reviewed_by_staff_id IS NOT NULL AND reviewed_at IS NOT NULL
      AND rejection_reason IS NULL AND advance_id IS NOT NULL)
    OR (status = 'rejected' AND reviewed_by_staff_id IS NOT NULL AND reviewed_at IS NOT NULL
      AND rejection_reason IS NOT NULL AND rejection_reason ~ '[^[:space:]]'
      AND advance_id IS NULL)
  )
);

CREATE INDEX advance_reports_advance_ix ON order_advance_reports (order_id, advance_id);

CREATE TABLE order_advance_evidence (
  report_id varchar(36) PRIMARY KEY REFERENCES order_advance_reports (id),
  media_type varchar(32) NOT NULL CHECK (media_type IN ('image/jpeg', 'image/png', 'application/pdf')),
  size_bytes integer NOT NULL CHECK (size_bytes BETWEEN 1 AND 4194304),
  file_content bytea NOT NULL CHECK (octet_length(file_content) = size_bytes)
);

CREATE TABLE customer_accounts (
  customer_id varchar(36) PRIMARY KEY REFERENCES customers (id),
  email varchar(320) NOT NULL UNIQUE,
  invited_order_id varchar(36) NOT NULL REFERENCES orders (id),
  activated_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  password_hash varchar(255),
  login_failures smallint NOT NULL DEFAULT 0,
  login_window_until timestamptz
);

CREATE TABLE customer_access_links (
  customer_id varchar(36) PRIMARY KEY REFERENCES customers (id),
  token_hash varchar(64) NOT NULL UNIQUE,
  email varchar(320) NOT NULL,
  kind varchar(10) NOT NULL CHECK (kind IN ('activate', 'recover')),
  order_id varchar(36) REFERENCES orders (id),
  expires_at timestamptz NOT NULL
);

CREATE TABLE customer_access_codes (
  challenge_key varchar(64) PRIMARY KEY,
  code_hash varchar(64) NOT NULL,
  sent_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expires_at timestamptz NOT NULL,
  window_started_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  sends smallint NOT NULL DEFAULT 1,
  attempts smallint NOT NULL DEFAULT 0,
  consumed_at timestamptz
);

CREATE TABLE customer_sessions (
  token_hash varchar(64) PRIMARY KEY,
  customer_id varchar(36) NOT NULL REFERENCES customer_accounts (customer_id),
  expires_at timestamptz NOT NULL
);

CREATE INDEX customer_sessions_customer_ix ON customer_sessions (customer_id);
