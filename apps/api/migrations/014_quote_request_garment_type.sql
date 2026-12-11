ALTER TABLE quote_requests ADD (
  garment_type VARCHAR2(6)
    CONSTRAINT quote_req_garment_type_ck CHECK (garment_type IN ('upper', 'lower', 'dress', 'other'))
);
