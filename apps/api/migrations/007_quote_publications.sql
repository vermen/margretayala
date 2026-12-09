CREATE TABLE quote_publications (
  id VARCHAR2(36) CONSTRAINT quote_publications_pk PRIMARY KEY,
  quote_id VARCHAR2(36) NOT NULL CONSTRAINT quote_publications_quote_fk REFERENCES quotes (id),
  version NUMBER(10) NOT NULL,
  draft_version NUMBER(10) NOT NULL,
  whatsapp VARCHAR2(16) NOT NULL,
  description VARCHAR2(800 CHAR) NOT NULL,
  price_cop NUMBER(12) NOT NULL,
  valid_until VARCHAR2(10) NOT NULL,
  bust_cm NUMBER(5, 2),
  waist_cm NUMBER(5, 2),
  hip_cm NUMBER(5, 2),
  measurement_source VARCHAR2(8) NOT NULL,
  published_at TIMESTAMP WITH TIME ZONE DEFAULT SYSTIMESTAMP NOT NULL,
  reported_sent_at TIMESTAMP WITH TIME ZONE,
  CONSTRAINT quote_publications_version_uq UNIQUE (quote_id, version),
  CONSTRAINT quote_publications_draft_uq UNIQUE (quote_id, draft_version)
);
