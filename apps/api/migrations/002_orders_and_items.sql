-- Pedidos manuales: cabecera y líneas.

-- requested_date se guarda como texto ISO (AAAA-MM-DD) para no depender de la
-- zona horaria del driver: una fecha de calendario no es un instante.
CREATE TABLE orders (
  id VARCHAR2(36) NOT NULL,
  customer_name VARCHAR2(200) NOT NULL,
  customer_phone VARCHAR2(50),
  customer_email VARCHAR2(320),
  source VARCHAR2(20) NOT NULL,
  requested_date VARCHAR2(10),
  version NUMBER(9) DEFAULT 1 NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT SYSTIMESTAMP NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT SYSTIMESTAMP NOT NULL,
  CONSTRAINT orders_pk PRIMARY KEY (id),
  CONSTRAINT orders_customer_name_ck CHECK (TRIM(customer_name) <> ''),
  CONSTRAINT orders_contact_ck CHECK (
    (customer_phone IS NOT NULL AND TRIM(customer_phone) <> '')
    OR (customer_email IS NOT NULL AND TRIM(customer_email) <> '')
  ),
  CONSTRAINT orders_source_ck CHECK (
    source IN ('whatsapp', 'in_person', 'instagram', 'phone_call', 'other')
  ),
  CONSTRAINT orders_requested_date_ck CHECK (
    requested_date IS NULL
    OR REGEXP_LIKE(requested_date, '^[0-9]{4}-[0-9]{2}-[0-9]{2}$')
  ),
  CONSTRAINT orders_version_ck CHECK (version >= 1)
);

CREATE TABLE order_items (
  order_id VARCHAR2(36) NOT NULL,
  position NUMBER(4) NOT NULL,
  description VARCHAR2(500) NOT NULL,
  quantity NUMBER NOT NULL,
  CONSTRAINT order_items_pk PRIMARY KEY (order_id, position),
  CONSTRAINT order_items_order_fk FOREIGN KEY (order_id)
    REFERENCES orders (id) ON DELETE CASCADE,
  CONSTRAINT order_items_position_ck CHECK (position >= 1),
  CONSTRAINT order_items_description_ck CHECK (TRIM(description) <> ''),
  CONSTRAINT order_items_quantity_ck CHECK (
    quantity >= 1 AND quantity <= 999999 AND quantity = TRUNC(quantity)
  )
);

CREATE INDEX orders_created_ix ON orders (created_at DESC);
CREATE INDEX order_items_order_ix ON order_items (order_id);
