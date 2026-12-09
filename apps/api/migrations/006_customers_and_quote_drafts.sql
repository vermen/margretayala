CREATE TABLE customers (
  id VARCHAR2(36) CONSTRAINT customers_pk PRIMARY KEY,
  name VARCHAR2(200 CHAR) NOT NULL,
  whatsapp VARCHAR2(16) NOT NULL CONSTRAINT customers_whatsapp_uq UNIQUE,
  bust_cm NUMBER(5, 2),
  waist_cm NUMBER(5, 2),
  hip_cm NUMBER(5, 2),
  version NUMBER(10) DEFAULT 1 NOT NULL,
  CONSTRAINT customers_measurements_ck CHECK (bust_cm > 0 AND waist_cm > 0 AND hip_cm > 0)
);

ALTER TABLE orders ADD (
  customer_id VARCHAR2(36) CONSTRAINT orders_customer_fk REFERENCES customers (id)
);

CREATE INDEX orders_customer_ix ON orders (customer_id);

CREATE TABLE quotes (
  id VARCHAR2(36) CONSTRAINT quotes_pk PRIMARY KEY,
  customer_id VARCHAR2(36) NOT NULL CONSTRAINT quotes_customer_fk REFERENCES customers (id),
  request_id VARCHAR2(36) CONSTRAINT quotes_request_fk REFERENCES quote_requests (id),
  order_id VARCHAR2(36) CONSTRAINT quotes_order_fk REFERENCES orders (id),
  description VARCHAR2(800 CHAR) NOT NULL,
  price_cop NUMBER(12) NOT NULL,
  valid_until VARCHAR2(10) NOT NULL,
  bust_cm NUMBER(5, 2),
  waist_cm NUMBER(5, 2),
  hip_cm NUMBER(5, 2),
  measurement_source VARCHAR2(8) NOT NULL,
  version NUMBER(10) DEFAULT 1 NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT SYSTIMESTAMP NOT NULL,
  CONSTRAINT quotes_price_ck CHECK (price_cop > 0),
  CONSTRAINT quotes_measurements_ck CHECK (bust_cm > 0 AND waist_cm > 0 AND hip_cm > 0),
  CONSTRAINT quotes_measurement_source_ck CHECK (
    measurement_source IN ('entered', 'verified')
    OR (measurement_source = 'none' AND bust_cm IS NULL AND waist_cm IS NULL AND hip_cm IS NULL)
  )
);

CREATE INDEX quotes_customer_ix ON quotes (customer_id);
CREATE INDEX quotes_request_ix ON quotes (request_id);
CREATE INDEX quotes_order_ix ON quotes (order_id);
