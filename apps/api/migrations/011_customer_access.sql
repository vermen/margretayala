CREATE TABLE customer_accounts (
  customer_id VARCHAR2(36) CONSTRAINT customer_accounts_pk PRIMARY KEY
    CONSTRAINT customer_accounts_customer_fk REFERENCES customers (id),
  email VARCHAR2(320) NOT NULL CONSTRAINT customer_accounts_email_uq UNIQUE,
  invited_order_id VARCHAR2(36) NOT NULL
    CONSTRAINT customer_accounts_order_fk REFERENCES orders (id),
  activated_at TIMESTAMP WITH TIME ZONE DEFAULT SYSTIMESTAMP NOT NULL
);

CREATE TABLE customer_access_links (
  customer_id VARCHAR2(36) CONSTRAINT customer_access_links_pk PRIMARY KEY
    CONSTRAINT customer_access_links_customer_fk REFERENCES customers (id),
  token_hash VARCHAR2(64) NOT NULL CONSTRAINT customer_access_links_hash_uq UNIQUE,
  email VARCHAR2(320) NOT NULL,
  kind VARCHAR2(10) NOT NULL CHECK (kind IN ('activate', 'recover')),
  order_id VARCHAR2(36) CONSTRAINT customer_access_links_order_fk REFERENCES orders (id),
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL
);

CREATE TABLE customer_access_codes (
  challenge_key VARCHAR2(64) CONSTRAINT customer_access_codes_pk PRIMARY KEY,
  code_hash VARCHAR2(64) NOT NULL,
  sent_at TIMESTAMP WITH TIME ZONE DEFAULT SYSTIMESTAMP NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  window_started_at TIMESTAMP WITH TIME ZONE DEFAULT SYSTIMESTAMP NOT NULL,
  sends NUMBER(2) DEFAULT 1 NOT NULL,
  attempts NUMBER(2) DEFAULT 0 NOT NULL,
  consumed_at TIMESTAMP WITH TIME ZONE
);

CREATE TABLE customer_sessions (
  token_hash VARCHAR2(64) CONSTRAINT customer_sessions_pk PRIMARY KEY,
  customer_id VARCHAR2(36) NOT NULL
    CONSTRAINT customer_sessions_account_fk REFERENCES customer_accounts (customer_id),
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL
);

CREATE INDEX customer_sessions_customer_ix ON customer_sessions (customer_id);
