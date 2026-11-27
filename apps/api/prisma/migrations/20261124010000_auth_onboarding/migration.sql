ALTER TABLE users ADD COLUMN email_verified_at timestamptz, ADD COLUMN account_state varchar(20) NOT NULL DEFAULT 'ACTIVE';
ALTER TABLE users ADD CONSTRAINT users_account_state_check CHECK (account_state IN ('ACTIVE','UNVERIFIED','INVITED'));
CREATE TABLE auth_tokens (
  id uuid PRIMARY KEY, "userId" uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  purpose varchar(20) NOT NULL CHECK (purpose IN ('VERIFY','RESET','INVITE')),
  digest varchar(64) NOT NULL UNIQUE, "expiresAt" timestamptz NOT NULL,
  "createdAt" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX "auth_tokens_userId_purpose_createdAt_idx" ON auth_tokens("userId",purpose,"createdAt");
CREATE TABLE auth_mail (
  id uuid PRIMARY KEY, payload text NOT NULL, attempts integer NOT NULL DEFAULT 0,
  "availableAt" timestamptz NOT NULL DEFAULT now(), "lockedUntil" timestamptz,
  "sentAt" timestamptz, "createdAt" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX "auth_mail_sentAt_availableAt_idx" ON auth_mail("sentAt","availableAt");
CREATE TABLE resident_applications (
  id uuid PRIMARY KEY, "userId" uuid NOT NULL REFERENCES users(id), "apartmentId" uuid NOT NULL REFERENCES apartments(id),
  relationship varchar(20) NOT NULL CHECK (relationship IN ('OWNER','TENANT','OCCUPANT')),
  status varchar(20) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','APPROVED','REJECTED','INVITED')),
  "reviewedBy" uuid REFERENCES users(id), "reviewedAt" timestamptz, reason varchar(500), "createdAt" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX "resident_applications_status_createdAt_idx" ON resident_applications(status,"createdAt");
CREATE UNIQUE INDEX resident_applications_open_idx ON resident_applications("userId","apartmentId") WHERE status IN ('PENDING','INVITED');
