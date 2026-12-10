CREATE TABLE staff_accounts (
  id varchar(36) PRIMARY KEY,
  email varchar(320) NOT NULL,
  password_hash varchar(512) NOT NULL,
  is_active smallint NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX staff_accounts_email_uix ON staff_accounts (lower(email));

CREATE TABLE staff_sessions (
  token_hash varchar(64) PRIMARY KEY,
  staff_account_id varchar(36) NOT NULL REFERENCES staff_accounts (id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX staff_sessions_account_ix ON staff_sessions (staff_account_id);
CREATE INDEX staff_sessions_expires_ix ON staff_sessions (expires_at);

CREATE TABLE customers (
  id varchar(36) PRIMARY KEY,
  name varchar(200) NOT NULL,
  whatsapp varchar(16) NOT NULL CONSTRAINT customers_whatsapp_uq UNIQUE,
  bust_cm numeric(5, 2) CHECK (bust_cm > 0),
  waist_cm numeric(5, 2) CHECK (waist_cm > 0),
  hip_cm numeric(5, 2) CHECK (hip_cm > 0),
  version bigint NOT NULL DEFAULT 1 CHECK (version >= 1)
);

CREATE TABLE orders (
  id varchar(36) PRIMARY KEY,
  customer_id varchar(36) REFERENCES customers (id),
  customer_name varchar(200) NOT NULL CHECK (btrim(customer_name) <> ''),
  customer_phone varchar(50),
  customer_email varchar(320),
  source varchar(20) NOT NULL CHECK (source IN ('whatsapp', 'in_person', 'instagram', 'phone_call', 'other')),
  requested_date varchar(10) CHECK (requested_date ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'),
  confirmed_date varchar(10) CHECK (confirmed_date ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'),
  advance_reporting_open smallint NOT NULL DEFAULT 1 CHECK (advance_reporting_open IN (0, 1)),
  version integer NOT NULL DEFAULT 1 CHECK (version >= 1),
  created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT orders_contact_nonblank_ck CHECK (
    NULLIF(btrim(customer_phone), '') IS NOT NULL
    OR NULLIF(btrim(customer_email), '') IS NOT NULL
  )
);

CREATE INDEX orders_created_ix ON orders (created_at DESC);
CREATE INDEX orders_customer_ix ON orders (customer_id);

CREATE TABLE order_items (
  order_id varchar(36) NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
  position smallint NOT NULL CHECK (position >= 1),
  description varchar(800) NOT NULL CHECK (btrim(description) <> ''),
  quantity integer NOT NULL CHECK (quantity BETWEEN 1 AND 999999),
  PRIMARY KEY (order_id, position)
);

CREATE TABLE order_advances (
  id varchar(36) PRIMARY KEY,
  order_id varchar(36) NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
  amount_cop bigint NOT NULL CHECK (amount_cop BETWEEN 1 AND 999999999999),
  paid_date varchar(10) NOT NULL CHECK (paid_date ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'),
  method varchar(20) NOT NULL CHECK (method IN ('cash', 'bank_transfer', 'digital_wallet', 'other')),
  created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  voided_at timestamptz,
  voided_by_staff_id varchar(36) REFERENCES staff_accounts (id),
  void_reason varchar(500),
  CONSTRAINT order_advances_order_id_uq UNIQUE (order_id, id),
  CONSTRAINT order_advances_void_ck CHECK (
    (voided_at IS NULL AND voided_by_staff_id IS NULL AND void_reason IS NULL)
    OR (voided_at IS NOT NULL AND voided_by_staff_id IS NOT NULL AND NULLIF(btrim(void_reason), '') IS NOT NULL)
  )
);

CREATE TABLE quote_requests (
  id varchar(36) PRIMARY KEY,
  whatsapp varchar(16) NOT NULL,
  description varchar(800) NOT NULL,
  measurement_preference varchar(5) NOT NULL,
  measurement_profile varchar(6) CHECK (measurement_profile IN ('female', 'male')),
  bust_cm numeric(5, 2) CHECK (bust_cm > 0),
  waist_cm numeric(5, 2) CHECK (waist_cm > 0),
  hip_cm numeric(5, 2) CHECK (hip_cm > 0),
  created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT quote_requests_preference_ck CHECK (
    measurement_preference = 'share'
    OR (measurement_preference = 'help' AND bust_cm IS NULL AND waist_cm IS NULL AND hip_cm IS NULL)
  )
);

CREATE INDEX quote_requests_created_ix ON quote_requests (created_at, id);

CREATE TABLE quotes (
  id varchar(36) PRIMARY KEY,
  customer_id varchar(36) NOT NULL REFERENCES customers (id),
  request_id varchar(36) REFERENCES quote_requests (id),
  order_id varchar(36) REFERENCES orders (id),
  description varchar(800) NOT NULL,
  price_cop bigint NOT NULL CHECK (price_cop BETWEEN 1 AND 999999999999),
  valid_until varchar(10) NOT NULL,
  bust_cm numeric(5, 2) CHECK (bust_cm > 0),
  waist_cm numeric(5, 2) CHECK (waist_cm > 0),
  hip_cm numeric(5, 2) CHECK (hip_cm > 0),
  measurement_source varchar(8) NOT NULL,
  version bigint NOT NULL DEFAULT 1 CHECK (version >= 1),
  created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT quotes_measurement_source_ck CHECK (
    measurement_source IN ('entered', 'verified')
    OR (measurement_source = 'none' AND bust_cm IS NULL AND waist_cm IS NULL AND hip_cm IS NULL)
  )
);

CREATE INDEX quotes_customer_ix ON quotes (customer_id);
CREATE INDEX quotes_request_ix ON quotes (request_id);
CREATE INDEX quotes_order_ix ON quotes (order_id);

CREATE TABLE quote_publications (
  id varchar(36) PRIMARY KEY,
  quote_id varchar(36) NOT NULL REFERENCES quotes (id),
  version bigint NOT NULL,
  draft_version bigint NOT NULL,
  whatsapp varchar(16) NOT NULL,
  description varchar(800) NOT NULL,
  price_cop bigint NOT NULL CHECK (price_cop BETWEEN 1 AND 999999999999),
  valid_until varchar(10) NOT NULL,
  bust_cm numeric(5, 2),
  waist_cm numeric(5, 2),
  hip_cm numeric(5, 2),
  measurement_source varchar(8) NOT NULL,
  published_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  reported_sent_at timestamptz,
  CONSTRAINT quote_publications_version_uq UNIQUE (quote_id, version),
  CONSTRAINT quote_publications_draft_uq UNIQUE (quote_id, draft_version)
);

CREATE TABLE quote_acceptances (
  quote_id varchar(36) PRIMARY KEY REFERENCES quotes (id),
  publication_id varchar(36) NOT NULL UNIQUE REFERENCES quote_publications (id),
  order_id varchar(36) NOT NULL REFERENCES orders (id),
  accepted_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX quote_acceptances_order_ix ON quote_acceptances (order_id);
