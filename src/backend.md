Node.js / Express Backend Architecture Reference
This document summarizes the backend design, API contracts, database constraints, and concurrency rules across the four core models: Users, Organizations & Members, Events, and Registrations.

1. Users & Authentication (users)
Schema & Types
Primary Key: id (UUID, DEFAULT gen_random_uuid()) — replaces legacy INTEGER user IDs.

Core Fields: firstname, lastname, email (TEXT, NOT NULL, UNIQUE), password_hash (TEXT, NOT NULL), created_at, updated_at (TIMESTAMPTZ).

Global vs. Tenant Scope: users holds identity and credentials only. Organizational roles (owner, admin, scanner) reside in organization_members.

Endpoints & Rules
POST /api/auth/register: Validates email, password, and optional firstname/lastname; normalizes email (trim().toLowerCase()); hashes password with bcrypt; maps duplicate email errors (23505) to 409 or 400; returns safe user fields (never password_hash) and auth token if auto-logging in.

POST /api/auth/login: Verifies normalized email and bcrypt password hash (401 on mismatch); queries organization_members joined with organizations to return the user's memberships and roles.

GET /api/auth/me: Authenticates JWT (401 if missing/invalid) and returns the current user profile plus active organization memberships.

PATCH /api/users/me: Updates firstname, lastname, or password (after verifying currentPassword) and sets updated_at = NOW().

2. Organizations & Memberships (organizations, organization_members)
Schema & Types
organizations: id (UUID, PK), name (TEXT, NOT NULL), slug (TEXT, NOT NULL, UNIQUE), is_verified (BOOLEAN, DEFAULT FALSE), created_at, updated_at.

organization_members: id (UUID, PK), user_id (UUID, FK -> users(id) ON DELETE CASCADE), organization_id (UUID, FK -> organizations(id) ON DELETE CASCADE), role (VARCHAR(20), DEFAULT 'scanner', CHECK IN ('owner', 'admin', 'scanner')), invited_by (UUID, FK -> users(id) ON DELETE SET NULL), unique constraint uq_organization_members_org_user on (organization_id, user_id), and index idx_organization_members_user_id.

Endpoints, Middleware & Rules
POST /api/organizations: Requires authenticated user (req.user.id UUID). Runs a single transaction (BEGIN / COMMIT / ROLLBACK) to insert into organizations and insert the creator into organization_members with role = 'owner' and invited_by = null.

GET /api/organizations & GET /api/organizations/:organizationId: Lists user organizations with roles, or fetches a specific organization after verifying membership (403 if non-member, 404 if missing).

Tenant & RBAC Middleware (requireOrgMember, requireOrgRole): Validates UUID format (22P02), checks (organizationId, req.user.id) in organization_members, attaches req.membership = { organizationId, role }, and blocks unauthorized roles with 403 Forbidden.

Staff Management (GET, POST, PATCH /api/organizations/:organizationId/members): Allows owner to list members, add existing users by email (admin or scanner), and update roles while guarding against leaving an organization with zero owners.

3. Events (event)
Schema & Types
Primary & Foreign Keys: id (UUID, PK, DEFAULT gen_random_uuid()), organization_id (UUID, NOT NULL, FK -> organizations(id)), optional creator reference (UUID, FK -> users(id)).

Fields: title (TEXT/VARCHAR, NOT NULL, renamed from event_name), description, deadline (TIMESTAMPTZ, NOT NULL, renamed from event_date), capacity (INTEGER, NOT NULL), current_attendee_count (INTEGER, NOT NULL, DEFAULT 0).

Endpoints & Rules
Tenant Scoping: Mutations (UPDATE, DELETE) filter by both id = $1 AND organization_id = $2 and require owner or admin role in the target organization.

Capacity & Cutoff Integrity: Validates deadline (ISO-8601 timestamp) and capacity (positive integer), and prevents lowering capacity below current_attendee_count on update.

Error Mapping: Maps invalid UUID syntax (22P02) to 400, check constraint violations (23514) to 400, and restricted deletes when active registrations exist (23503 via ON DELETE RESTRICT) to 409 or 400.

4. Registrations & Gate Check-In (registrations)
Schema & Types
Keys & References: id (UUID, PK), event_id (UUID, NOT NULL, FK -> event(id) ON DELETE RESTRICT), checked_in_by (UUID, nullable, FK -> users(id) ON DELETE SET NULL).

Guest & Ticket Fields: attendee_name (TEXT, NOT NULL), phone_number (TEXT, NOT NULL, normalized E.164 such as +2519... or +2517...), email (nullable), ticket_code (VARCHAR(12), NOT NULL, UNIQUE), qr_token (UUID, NOT NULL, UNIQUE, DEFAULT gen_random_uuid()).

Lifecycle & Audit Fields: status (pending_payment, registered, attended, cancelled), payment_status (free, unpaid, paid, refunded), payment_ref (nullable, UNIQUE), checked_in_at (TIMESTAMPTZ, nullable), created_at, updated_at.

Uniqueness: Partial unique index on (event_id, phone_number) WHERE status != 'cancelled' blocks duplicate active registrations per phone number while permitting re-registration after cancellation.

Endpoints, Transactions & Rules
POST /api/events/:eventId/register: Opens a pg transaction (BEGIN / COMMIT / ROLLBACK), locks the event row via SELECT ... FOR UPDATE, checks deadline and current_attendee_count < capacity, generates a unique ticket_code, inserts the registration, increments current_attendee_count, commits, and triggers SMS notification asynchronously outside the lock.

GET /api/registrations/ticket/:qrToken & POST /api/registrations/check-in: Supports pass lookup by qr_token or ticket_code without attendee login. Check-in requires an authenticated organization member (owner, admin, or scanner) for the event's organization; rejects cancelled or pending_payment (400), returns 409 with checked_in_at if already attended, or atomically sets status = 'attended', checked_in_at = NOW(), and checked_in_by = req.user.id.

PATCH /api/registrations/:id/cancel: Locks the event row with FOR UPDATE, transitions a 'registered' row to 'cancelled', updates updated_at, and decrements current_attendee_count safely (GREATEST(current_attendee_count - 1, 0)).