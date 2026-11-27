ALTER TABLE incident_history DROP CONSTRAINT incident_history_event_type_check;
ALTER TABLE incident_history ADD CONSTRAINT incident_history_event_type_check
  CHECK (event_type IN ('CREATED','STATUS','CATEGORY','COST','PRIORITY'));
