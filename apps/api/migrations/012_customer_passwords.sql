ALTER TABLE customer_accounts ADD (
  password_hash VARCHAR2(255),
  login_failures NUMBER(2) DEFAULT 0 NOT NULL,
  login_window_until TIMESTAMP WITH TIME ZONE
);
