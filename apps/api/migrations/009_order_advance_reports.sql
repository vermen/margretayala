ALTER TABLE orders ADD (
  advance_reporting_open NUMBER(1) DEFAULT 1 NOT NULL,
  CONSTRAINT orders_advance_reporting_ck CHECK (advance_reporting_open IN (0, 1))
);

-- El vínculo no puede apuntar a un anticipo de otro pedido.
ALTER TABLE order_advances ADD CONSTRAINT order_advances_order_id_uq UNIQUE (order_id, id);

CREATE TABLE order_advance_reports (
  id VARCHAR2(36) NOT NULL,
  order_id VARCHAR2(36) NOT NULL,
  source VARCHAR2(20) NOT NULL,
  created_by_staff_id VARCHAR2(36),
  amount_cop NUMBER NOT NULL,
  paid_date VARCHAR2(10) NOT NULL,
  method VARCHAR2(20) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT SYSTIMESTAMP NOT NULL,
  submission_key VARCHAR2(36) NOT NULL,
  status VARCHAR2(20) DEFAULT 'pending' NOT NULL,
  reviewed_by_staff_id VARCHAR2(36),
  reviewed_at TIMESTAMP WITH TIME ZONE,
  rejection_reason VARCHAR2(500 CHAR),
  advance_id VARCHAR2(36),
  CONSTRAINT advance_reports_pk PRIMARY KEY (id),
  CONSTRAINT advance_reports_order_fk FOREIGN KEY (order_id)
    REFERENCES orders (id),
  CONSTRAINT advance_reports_creator_fk FOREIGN KEY (created_by_staff_id)
    REFERENCES staff_accounts (id),
  CONSTRAINT advance_reports_reviewer_fk FOREIGN KEY (reviewed_by_staff_id)
    REFERENCES staff_accounts (id),
  CONSTRAINT advance_reports_advance_fk FOREIGN KEY (order_id, advance_id)
    REFERENCES order_advances (order_id, id),
  CONSTRAINT advance_reports_submission_uq UNIQUE (order_id, source, submission_key),
  CONSTRAINT advance_reports_source_ck CHECK (
    (source = 'client_link' AND created_by_staff_id IS NULL)
    OR (source = 'staff' AND created_by_staff_id IS NOT NULL)
  ),
  CONSTRAINT advance_reports_amount_ck CHECK (
    amount_cop BETWEEN 1 AND 999999999999 AND amount_cop = TRUNC(amount_cop)
  ),
  CONSTRAINT advance_reports_paid_date_ck CHECK (
    REGEXP_LIKE(paid_date, '^[0-9]{4}-[0-9]{2}-[0-9]{2}$')
  ),
  CONSTRAINT advance_reports_method_ck CHECK (
    method IN ('cash', 'bank_transfer', 'digital_wallet', 'other')
  ),
  CONSTRAINT advance_reports_resolution_ck CHECK (
    (status = 'pending' AND reviewed_by_staff_id IS NULL AND reviewed_at IS NULL
      AND rejection_reason IS NULL AND advance_id IS NULL)
    OR (status = 'confirmed' AND reviewed_by_staff_id IS NOT NULL AND reviewed_at IS NOT NULL
      AND rejection_reason IS NULL AND advance_id IS NOT NULL)
    OR (status = 'rejected' AND reviewed_by_staff_id IS NOT NULL AND reviewed_at IS NOT NULL
      AND rejection_reason IS NOT NULL AND REGEXP_LIKE(rejection_reason, '[^[:space:]]')
      AND advance_id IS NULL)
  )
);

CREATE INDEX advance_reports_advance_ix ON order_advance_reports (order_id, advance_id);

CREATE TABLE order_advance_evidence (
  report_id VARCHAR2(36) NOT NULL,
  media_type VARCHAR2(32) NOT NULL,
  size_bytes NUMBER NOT NULL,
  file_content BLOB NOT NULL,
  CONSTRAINT advance_evidence_pk PRIMARY KEY (report_id),
  CONSTRAINT advance_evidence_report_fk FOREIGN KEY (report_id)
    REFERENCES order_advance_reports (id),
  CONSTRAINT advance_evidence_media_type_ck CHECK (
    media_type IN ('image/jpeg', 'image/png', 'application/pdf')
  ),
  CONSTRAINT advance_evidence_size_ck CHECK (
    size_bytes BETWEEN 1 AND 4194304 AND size_bytes = TRUNC(size_bytes)
  )
);
