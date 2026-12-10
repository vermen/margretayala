ALTER TABLE quote_requests ADD (
  measurement_profile VARCHAR2(6)
    CONSTRAINT quote_req_measurement_profile_ck CHECK (measurement_profile IN ('female', 'male'))
);
