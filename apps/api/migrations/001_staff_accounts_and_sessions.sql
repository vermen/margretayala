-- Cuentas internas y sesiones del panel operativo.

CREATE TABLE staff_accounts (
  id VARCHAR2(36) NOT NULL,
  email VARCHAR2(320) NOT NULL,
  password_hash VARCHAR2(512) NOT NULL,
  is_active NUMBER(1) DEFAULT 1 NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT SYSTIMESTAMP NOT NULL,
  CONSTRAINT staff_accounts_pk PRIMARY KEY (id),
  CONSTRAINT staff_accounts_is_active_ck CHECK (is_active IN (0, 1))
);

-- El correo es único sin distinguir mayúsculas.
CREATE UNIQUE INDEX staff_accounts_email_uix ON staff_accounts (LOWER(email));

CREATE TABLE staff_sessions (
  token_hash CHAR(64) NOT NULL,
  staff_account_id VARCHAR2(36) NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT SYSTIMESTAMP NOT NULL,
  CONSTRAINT staff_sessions_pk PRIMARY KEY (token_hash),
  CONSTRAINT staff_sessions_account_fk FOREIGN KEY (staff_account_id)
    REFERENCES staff_accounts (id) ON DELETE CASCADE
);

CREATE INDEX staff_sessions_account_ix ON staff_sessions (staff_account_id);
CREATE INDEX staff_sessions_expires_ix ON staff_sessions (expires_at);
