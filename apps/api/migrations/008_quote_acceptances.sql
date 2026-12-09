ALTER TABLE orders MODIFY (customer_name VARCHAR2(200 CHAR));

ALTER TABLE order_items MODIFY (description VARCHAR2(800 CHAR));

CREATE TABLE quote_acceptances (
  quote_id VARCHAR2(36) CONSTRAINT quote_acceptances_pk PRIMARY KEY
    CONSTRAINT quote_acceptances_quote_fk REFERENCES quotes (id),
  publication_id VARCHAR2(36) NOT NULL CONSTRAINT quote_acceptances_pub_uq UNIQUE
    CONSTRAINT quote_acceptances_pub_fk REFERENCES quote_publications (id),
  order_id VARCHAR2(36) NOT NULL CONSTRAINT quote_acceptances_order_fk REFERENCES orders (id),
  accepted_at TIMESTAMP WITH TIME ZONE DEFAULT SYSTIMESTAMP NOT NULL
);

CREATE INDEX quote_acceptances_order_ix ON quote_acceptances (order_id);
