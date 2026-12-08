-- Sustituye las comparaciones con '' de la migración 002 ya aplicada.
-- Valida las reglas nuevas antes de retirar las anteriores.
ALTER TABLE orders ADD CONSTRAINT orders_name_nonblank_ck
  CHECK (TRIM(customer_name) IS NOT NULL);

ALTER TABLE orders ADD CONSTRAINT orders_contact_nonblank_ck
  CHECK (TRIM(customer_phone) IS NOT NULL OR TRIM(customer_email) IS NOT NULL);

ALTER TABLE order_items ADD CONSTRAINT order_items_desc_nonblank_ck
  CHECK (TRIM(description) IS NOT NULL);

ALTER TABLE orders DROP CONSTRAINT orders_customer_name_ck;
ALTER TABLE orders DROP CONSTRAINT orders_contact_ck;
ALTER TABLE order_items DROP CONSTRAINT order_items_description_ck;
