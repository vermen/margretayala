-- Fecha de entrega confirmada y anticipos recibidos.

-- confirmed_date sigue la representación de requested_date: texto ISO sin hora.
ALTER TABLE orders ADD (
  confirmed_date VARCHAR2(10),
  CONSTRAINT orders_confirmed_date_ck CHECK (
    confirmed_date IS NULL
    OR REGEXP_LIKE(confirmed_date, '^[0-9]{4}-[0-9]{2}-[0-9]{2}$')
  )
);

CREATE TABLE order_advances (
  id VARCHAR2(36) NOT NULL,
  order_id VARCHAR2(36) NOT NULL,
  amount_cop NUMBER(12) NOT NULL,
  paid_date VARCHAR2(10) NOT NULL,
  method VARCHAR2(20) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT SYSTIMESTAMP NOT NULL,
  voided_at TIMESTAMP WITH TIME ZONE,
  voided_by_staff_id VARCHAR2(36),
  void_reason VARCHAR2(500),
  CONSTRAINT order_advances_pk PRIMARY KEY (id),
  CONSTRAINT order_advances_order_fk FOREIGN KEY (order_id)
    REFERENCES orders (id) ON DELETE CASCADE,
  CONSTRAINT order_advances_voided_by_fk FOREIGN KEY (voided_by_staff_id)
    REFERENCES staff_accounts (id),
  CONSTRAINT order_advances_amount_ck CHECK (
    amount_cop > 0 AND amount_cop = TRUNC(amount_cop)
  ),
  CONSTRAINT order_advances_paid_date_ck CHECK (
    REGEXP_LIKE(paid_date, '^[0-9]{4}-[0-9]{2}-[0-9]{2}$')
  ),
  CONSTRAINT order_advances_method_ck CHECK (
    method IN ('cash', 'bank_transfer', 'digital_wallet', 'other')
  ),
  -- Los tres datos de anulación se guardan juntos o no se guarda ninguno.
  CONSTRAINT order_advances_void_ck CHECK (
    (voided_at IS NULL AND voided_by_staff_id IS NULL AND void_reason IS NULL)
    OR (
      voided_at IS NOT NULL
      AND voided_by_staff_id IS NOT NULL
      AND TRIM(void_reason) IS NOT NULL
    )
  )
);

CREATE INDEX order_advances_order_ix ON order_advances (order_id);
