-- AptCare AI: compact project schema, 16 tables. PostgreSQL 17 + pgvector.
-- For a NEW database only: psql -v ON_ERROR_STOP=1 -d <new_database> -f db.sql
-- Does not change the running app's Prisma schema/migrations.
-- One role per user, time-bounded apartment memberships, one building per staff.
-- Costs are fields on incidents. No payments, fund ledger, SaaS or general chat.
BEGIN;
SET LOCAL search_path = public;
CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- 1. Buildings.
CREATE TABLE buildings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code varchar(20) NOT NULL UNIQUE,
  name varchar(150) NOT NULL,
  address text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
-- 2. Floor is a field, not its own management module/table.
CREATE TABLE apartments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  building_id uuid NOT NULL REFERENCES buildings(id),
  code varchar(20) NOT NULL,
  floor_label varchar(20) NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  UNIQUE (building_id,code),
  UNIQUE (id,building_id)
);
-- 3. Stable labels used by the web application and ML.
CREATE TABLE incident_categories (
  code varchar(30) PRIMARY KEY,
  name varchar(100) NOT NULL,
  description text,
  is_active boolean NOT NULL DEFAULT true
);
-- 4. Resident/staff/manager profiles and role live in a single users table.
CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name varchar(150) NOT NULL CHECK (length(btrim(full_name)) > 0),
  email varchar(255) NOT NULL UNIQUE CHECK (email = lower(btrim(email)) AND position('@' in email) > 1),
  password_hash text NOT NULL CHECK (length(password_hash) >= 20),
  phone varchar(30),
  role varchar(20) NOT NULL CHECK (role IN ('ADMIN','MANAGER','TECHNICIAN','RESIDENT')),
  building_id uuid REFERENCES buildings(id), -- Staff scope only; residents use memberships.
  specialty_category_code varchar(30) REFERENCES incident_categories(code),
  is_available boolean NOT NULL DEFAULT true,
  is_active boolean NOT NULL DEFAULT true,
  token_version integer NOT NULL DEFAULT 0 CHECK (token_version >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((role IN ('MANAGER','TECHNICIAN')) = (building_id IS NOT NULL)),
  CHECK (specialty_category_code IS NULL OR role = 'TECHNICIAN')
);
CREATE INDEX users_building_role_idx ON users(building_id,role);

-- 5. Many users per apartment, many apartments per user, preserving move history.
-- Dates use [start_date, end_date): end_date is the first day no longer valid.
CREATE TABLE apartment_memberships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  apartment_id uuid NOT NULL REFERENCES apartments(id),
  user_id uuid NOT NULL REFERENCES users(id),
  relationship varchar(20) NOT NULL CHECK (relationship IN ('OWNER','TENANT','OCCUPANT')),
  start_date date NOT NULL DEFAULT CURRENT_DATE,
  end_date date,
  created_by uuid NOT NULL REFERENCES users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (end_date IS NULL OR end_date > start_date),
  CONSTRAINT apartment_memberships_no_overlap EXCLUDE USING gist (
    user_id WITH =,
    apartment_id WITH =,
    daterange(start_date,end_date,'[)') WITH &&
  )
);
CREATE INDEX memberships_user_idx ON apartment_memberships(user_id,start_date,end_date);
CREATE INDEX memberships_apartment_idx ON apartment_memberships(apartment_id,start_date,end_date);

-- 6. Core incident record, including simple cost/source information.
CREATE TABLE incidents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_no bigint GENERATED ALWAYS AS IDENTITY UNIQUE,
  reporter_id uuid NOT NULL REFERENCES users(id),
  building_id uuid NOT NULL REFERENCES buildings(id),
  apartment_id uuid,
  location_type varchar(20) NOT NULL DEFAULT 'UNKNOWN'
    CHECK (location_type IN ('PRIVATE_UNIT','COMMON_AREA','UNKNOWN')),
  location_description text NOT NULL CHECK (length(btrim(location_description)) > 0),
  title varchar(200) NOT NULL CHECK (length(btrim(title)) >= 3),
  description text NOT NULL CHECK (length(btrim(description)) > 0),
  category_code varchar(30) REFERENCES incident_categories(code),
  priority varchar(20) NOT NULL DEFAULT 'NORMAL' CHECK (priority IN ('LOW','NORMAL','HIGH','CRITICAL')),
  status varchar(30) NOT NULL DEFAULT 'NEW' CHECK (status IN
    ('NEW','RECEIVED','ASSIGNED','IN_PROGRESS','WAITING','AWAITING_CONFIRMATION','CLOSED','REOPENED','REJECTED','CANCELLED')),
  response_due_at timestamptz,
  resolution_due_at timestamptz,
  first_responded_at timestamptz,
  resolved_at timestamptz,
  closed_at timestamptz,
  root_cause text,
  resolution_summary text,
  estimated_cost bigint CHECK (estimated_cost >= 0),
  actual_cost bigint CHECK (actual_cost >= 0),
  funding_source varchar(30) NOT NULL DEFAULT 'UNDETERMINED' CHECK (funding_source IN
    ('UNDETERMINED','MAINTENANCE_FUND','OPERATING_BUDGET','PRIVATE_PARTY','WARRANTY','OTHER')),
  payer_description text,
  cost_basis text,
  cost_visible_to_reporter boolean NOT NULL DEFAULT false,
  cost_confirmed_by uuid REFERENCES users(id),
  cost_confirmed_at timestamptz,
  updated_by uuid NOT NULL REFERENCES users(id),
  change_reason text,
  version integer NOT NULL DEFAULT 1 CHECK (version > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (apartment_id,building_id) REFERENCES apartments(id,building_id),
  CHECK (location_type <> 'PRIVATE_UNIT' OR apartment_id IS NOT NULL),
  CHECK (location_type <> 'COMMON_AREA' OR apartment_id IS NULL),
  CHECK ((cost_confirmed_by IS NULL) = (cost_confirmed_at IS NULL)),
  CHECK (cost_confirmed_at IS NULL OR
    (funding_source <> 'UNDETERMINED' AND nullif(btrim(cost_basis),'') IS NOT NULL)),
  CHECK (cost_confirmed_at IS NULL OR funding_source NOT IN ('PRIVATE_PARTY','WARRANTY','OTHER')
    OR nullif(btrim(payer_description),'') IS NOT NULL)
);
CREATE INDEX incidents_queue_idx ON incidents(building_id,status,created_at DESC);
CREATE INDEX incidents_reporter_idx ON incidents(reporter_id,created_at DESC);
CREATE INDEX incidents_due_idx ON incidents(resolution_due_at) WHERE status NOT IN ('CLOSED','REJECTED','CANCELLED');

-- 7. Assignment rows preserve handovers, with one current responsible technician.
CREATE TABLE incident_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  incident_id uuid NOT NULL REFERENCES incidents(id),
  technician_id uuid NOT NULL REFERENCES users(id),
  assigned_by uuid NOT NULL REFERENCES users(id),
  assigned_at timestamptz NOT NULL DEFAULT now(),
  accepted_at timestamptz,
  ended_at timestamptz,
  end_reason text,
  CHECK (accepted_at IS NULL OR accepted_at >= assigned_at),
  CHECK (ended_at IS NULL OR ended_at >= coalesce(accepted_at,assigned_at)),
  CHECK (ended_at IS NULL OR nullif(btrim(end_reason),'') IS NOT NULL)
);
CREATE UNIQUE INDEX assignments_current_uq ON incident_assignments(incident_id) WHERE ended_at IS NULL;
CREATE INDEX assignments_technician_idx ON incident_assignments(technician_id,ended_at);
-- 8. One history table covers status, category and cost changes.
CREATE TABLE incident_history (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  incident_id uuid NOT NULL REFERENCES incidents(id),
  actor_id uuid NOT NULL REFERENCES users(id),
  event_type varchar(30) NOT NULL CHECK (event_type IN ('CREATED','STATUS','CATEGORY','COST')),
  old_data jsonb,
  new_data jsonb NOT NULL,
  reason text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX incident_history_idx ON incident_history(incident_id,id);
-- 9. Human conversation is attached to the incident, not a separate chat product.
CREATE TABLE incident_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  incident_id uuid NOT NULL REFERENCES incidents(id),
  author_id uuid NOT NULL REFERENCES users(id),
  body text NOT NULL CHECK (length(btrim(body)) > 0),
  is_internal boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (id,incident_id)
);
CREATE INDEX incident_comments_idx ON incident_comments(incident_id,created_at,id);
-- 10. Uploaded images and cost/completion evidence use the same table.
CREATE TABLE incident_attachments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  incident_id uuid NOT NULL REFERENCES incidents(id),
  comment_id uuid,
  uploaded_by uuid NOT NULL REFERENCES users(id),
  object_key text NOT NULL UNIQUE,
  original_name text NOT NULL,
  mime_type varchar(150) NOT NULL,
  byte_size bigint NOT NULL CHECK (byte_size > 0),
  purpose varchar(20) NOT NULL CHECK (purpose IN ('REPORT','PROGRESS','COMPLETION','COMMENT','COST_EVIDENCE')),
  is_internal boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (comment_id,incident_id) REFERENCES incident_comments(id,incident_id),
  CHECK ((purpose = 'COMMENT') = (comment_id IS NOT NULL))
);
-- 11. Resident feedback after completion.
CREATE TABLE feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  incident_id uuid NOT NULL UNIQUE REFERENCES incidents(id),
  user_id uuid NOT NULL REFERENCES users(id),
  rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment text,
  created_at timestamptz NOT NULL DEFAULT now()
);
-- 12. In-app notifications.
CREATE TABLE notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id),
  incident_id uuid REFERENCES incidents(id),
  title varchar(200) NOT NULL,
  body text NOT NULL,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX notifications_user_idx ON notifications(user_id,read_at,created_at DESC);

-- 13. RAG sources: one current file per document, no version-management subsystem.
CREATE TABLE documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title varchar(200) NOT NULL,
  building_id uuid REFERENCES buildings(id), -- NULL: complex-wide.
  object_key text NOT NULL UNIQUE,
  original_name text NOT NULL,
  uploaded_by uuid NOT NULL REFERENCES users(id),
  audience varchar(20) NOT NULL DEFAULT 'STAFF' CHECK (audience IN ('ALL_USERS','STAFF')),
  status varchar(20) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','PROCESSING','READY','FAILED','DISABLED')),
  approved_by uuid REFERENCES users(id),
  approved_at timestamptz,
  embedding_model text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((approved_by IS NULL) = (approved_at IS NULL))
);
-- 14. Text and its embedding are in the same row. Initial encoder dimension: 1536.
CREATE TABLE document_chunks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id uuid NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  ordinal integer NOT NULL CHECK (ordinal >= 0),
  content text NOT NULL CHECK (length(btrim(content)) > 0),
  page_number integer CHECK (page_number > 0),
  section_title text,
  embedding vector(1536),
  UNIQUE (document_id,ordinal)
);
CREATE INDEX document_chunks_vector_idx ON document_chunks USING hnsw (embedding vector_cosine_ops);
-- 15. ML predictions remain separate from the human-confirmed category on incidents.
CREATE TABLE ml_predictions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  incident_id uuid NOT NULL REFERENCES incidents(id),
  model_version text NOT NULL,
  predicted_category varchar(30) NOT NULL REFERENCES incident_categories(code),
  confidence double precision CHECK (confidence BETWEEN 0 AND 1),
  raw_score double precision,
  input_sha256 text NOT NULL CHECK (input_sha256 ~ '^[0-9a-f]{64}$'),
  confirmed_category varchar(30) REFERENCES incident_categories(code),
  reviewed_by uuid REFERENCES users(id),
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((reviewed_by IS NULL) = (reviewed_at IS NULL)),
  CHECK ((reviewed_by IS NULL) = (confirmed_category IS NULL))
);
CREATE INDEX ml_predictions_incident_idx ON ml_predictions(incident_id,created_at DESC);
-- 16. Assistant history only. Always filter by BOTH user_id and conversation_id.
CREATE TABLE chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id),
  conversation_id uuid NOT NULL,
  role varchar(20) NOT NULL CHECK (role IN ('USER','ASSISTANT')),
  content text NOT NULL,
  sources jsonb NOT NULL DEFAULT '[]' CHECK (jsonb_typeof(sources) = 'array'),
  model_name text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX chat_messages_owner_idx ON chat_messages(user_id,conversation_id,created_at,id);

-- Small automatic helpers; transition permissions and workflow belong to NestJS.
CREATE FUNCTION touch_updated_at() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at := clock_timestamp(); RETURN NEW; END $$;
CREATE TRIGGER users_touch BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION touch_updated_at();
CREATE TRIGGER documents_touch BEFORE UPDATE ON documents FOR EACH ROW EXECUTE FUNCTION touch_updated_at();

CREATE FUNCTION prepare_incident_update() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.version := OLD.version + 1;
  NEW.updated_at := clock_timestamp();
  IF (NEW.estimated_cost,NEW.actual_cost,NEW.funding_source,NEW.payer_description,NEW.cost_basis)
    IS DISTINCT FROM (OLD.estimated_cost,OLD.actual_cost,OLD.funding_source,OLD.payer_description,OLD.cost_basis) THEN
    NEW.cost_confirmed_by := NULL; NEW.cost_confirmed_at := NULL;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER incidents_prepare BEFORE UPDATE ON incidents FOR EACH ROW EXECUTE FUNCTION prepare_incident_update();

CREATE FUNCTION record_incident_history() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO incident_history(incident_id,actor_id,event_type,new_data,reason)
      VALUES (NEW.id,NEW.updated_by,'CREATED',jsonb_build_object('status',NEW.status,'category',NEW.category_code),NEW.change_reason);
  ELSE
    IF NEW.status IS DISTINCT FROM OLD.status THEN
      INSERT INTO incident_history(incident_id,actor_id,event_type,old_data,new_data,reason)
        VALUES (NEW.id,NEW.updated_by,'STATUS',jsonb_build_object('status',OLD.status),jsonb_build_object('status',NEW.status),NEW.change_reason);
    END IF;
    IF NEW.category_code IS DISTINCT FROM OLD.category_code THEN
      INSERT INTO incident_history(incident_id,actor_id,event_type,old_data,new_data,reason)
        VALUES (NEW.id,NEW.updated_by,'CATEGORY',jsonb_build_object('category',OLD.category_code),jsonb_build_object('category',NEW.category_code),NEW.change_reason);
    END IF;
    IF (NEW.estimated_cost,NEW.actual_cost,NEW.funding_source,NEW.payer_description,NEW.cost_basis,NEW.cost_confirmed_by,NEW.cost_confirmed_at,NEW.cost_visible_to_reporter)
      IS DISTINCT FROM (OLD.estimated_cost,OLD.actual_cost,OLD.funding_source,OLD.payer_description,OLD.cost_basis,OLD.cost_confirmed_by,OLD.cost_confirmed_at,OLD.cost_visible_to_reporter) THEN
      INSERT INTO incident_history(incident_id,actor_id,event_type,old_data,new_data,reason) VALUES
        (NEW.id,NEW.updated_by,'COST',
         jsonb_build_object('estimated',OLD.estimated_cost,'actual',OLD.actual_cost,'source',OLD.funding_source,'payer',OLD.payer_description,'basis',OLD.cost_basis,'confirmed_by',OLD.cost_confirmed_by,'confirmed_at',OLD.cost_confirmed_at,'visible',OLD.cost_visible_to_reporter),
         jsonb_build_object('estimated',NEW.estimated_cost,'actual',NEW.actual_cost,'source',NEW.funding_source,'payer',NEW.payer_description,'basis',NEW.cost_basis,'confirmed_by',NEW.cost_confirmed_by,'confirmed_at',NEW.cost_confirmed_at,'visible',NEW.cost_visible_to_reporter),NEW.change_reason);
    END IF;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER incidents_history AFTER INSERT OR UPDATE ON incidents FOR EACH ROW EXECUTE FUNCTION record_incident_history();
COMMENT ON TABLE incidents IS 'Cost/source records only, VND integer amounts. NestJS enforces role/scope, transitions and cost visibility.';
COMMENT ON TABLE apartment_memberships IS 'Resident access comes from valid memberships, not users.building_id. Prevent overlapping periods per user/apartment; different users/apartments may overlap.';
COMMENT ON TABLE documents IS 'Retrieve only READY and approved documents matching user audience/building; enforce in backend.';
COMMENT ON TABLE ml_predictions IS 'Training data and model metadata are kept with Colab/artifacts, not duplicated as database subsystems.';
COMMIT;
