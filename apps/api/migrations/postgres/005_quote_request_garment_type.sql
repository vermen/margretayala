ALTER TABLE quote_requests ADD COLUMN garment_type varchar(6)
  CHECK (garment_type IN ('upper', 'lower', 'dress', 'other'));
