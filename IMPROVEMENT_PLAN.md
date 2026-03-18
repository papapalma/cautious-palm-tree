# BMDC System — Project Status

> Last updated: March 7, 2026

---

## ✅ Completed Fixes

### Security
| # | Fix | File |
|---|---|---|
| 1 | JWT secret now throws on startup if `JWT_SECRET` env is missing — no more insecure fallback | `Backend/src/lib/auth.ts` |

### Role Bugs (all `'staff'` → correct role names)
| # | Fix | File |
|---|---|---|
| 2 | Items routes now use `['admin', 'staff-inventory']` | `items/route.ts`, `items/[id]/route.ts` |
| 3 | Lendings routes now use `['admin', 'staff-inventory']` | `lendings/route.ts`, `lendings/[id]/return/route.ts` |
| 4 | Programs routes now use `['admin', 'staff-trainees']` | `programs/route.ts` |
| 5 | Trainees routes now use `['admin', 'staff-trainees']` | `trainees/route.ts` |

### Data / Schema Bugs
| # | Fix | File |
|---|---|---|
| 6 | Reports dashboard column names fixed: `expected_return_date`, `actual_return_date` | `reports/dashboard/route.ts` |
| 7 | Trainee dashboard removed non-existent columns `session_number`, `date`, `topic`; uses `title`, `session_date` | `trainees/me/dashboard/route.ts` |
| 8 | Anomaly service types aligned to DB CHECK: `quantity_mismatch`, `overdue`, `system_alert` | `anomalyService.ts` |
| 9 | Anomaly service column-to-column comparison fixed (no longer compares quantity against string literal) | `anomalyService.ts` |
| 10 | `User.role` now includes `'trainee'` | `Backend/src/types/index.ts` |
| 11 | `Program.status` now includes `'cancelled'` | `Backend/src/types/index.ts` |
| 12 | Reports lendings route uses `lending.quantity` instead of `lending.items.reduce(...)` | `reports/lendings/route.ts` |
| 13 | Programs instructors route updated for Next.js 15 async `params` | `programs/[id]/instructors/route.ts` |

### Trainee Accounts
| # | Fix | File |
|---|---|---|
| 14 | Staff-created trainees now automatically get a `users` row + `trainee_accounts` link and a temp password | `traineeService.ts`, `trainees/route.ts` |

### QR / Frontend Types
| # | Fix | File |
|---|---|---|
| 15 | `QRCodeModal`, `ItemDetailsModal`, `EditItemModal`, `ItemsPage` — item IDs changed from `number` to `string` (UUID) | Multiple frontend files |
| 16 | `QRCodeDisplay` no longer requires a `size` prop — fills its container via CSS | `QRCodeDisplay.tsx` |
| 17 | `TraineeDetailsModal` redesigned as compact tabbed layout (Info / Trainings / QR Code) with downloadable QR | `TraineeDetailsModal.tsx` |
| 18 | `TraineesPage` maps `qr_code` field so admin modal shows the QR tab | `TraineesPage.tsx` |

### Lending — External Borrower Support
| # | Fix | File |
|---|---|---|
| 19 | `lendings.trainee_id` made nullable; added `borrower_name` and `borrower_contact` columns with CHECK constraint | `database/add-external-borrower.sql` *(run this migration)* |
| 20 | Backend `Lending` type updated: `trainee_id` optional, `borrower_name?`, `borrower_contact?` | `Backend/src/types/index.ts` |
| 21 | `createLendingSchema` refactored: `trainee_id` optional with `.refine()` requiring either trainee or borrower name | `Backend/src/utils/validators.ts` |
| 22 | `createLending()` conditionally sets borrower fields | `Backend/src/services/lendingService.ts` |
| 23 | `AddLendingModal` created — Trainee / External borrower toggle, item dropdown (only in-stock), quantity clamping, future-date validation | `Frontend/src/components/AddLendingModal.tsx` |
| 24 | `LendingsPage` wired with "New Lending" button; data mapping fixed (`lent_date`, joined `item.name`, joined `trainee` name or `borrower_name`) | `Frontend/src/pages/LendingsPage.tsx` |

### Lending — Quantity & Validation Fixes
| # | Fix | File |
|---|---|---|
| 25 | Quantity `max` attribute bug fixed — was `max={maxQuantity \|\| undefined}` which stripped `max` when value was 0 | `AddLendingModal.tsx` |
| 26 | Quantity `onChange` now sanitizes input — ignores negative numbers and non-numeric characters | `AddLendingModal.tsx` |
| 27 | Future-date validation added — `expected_return_date` must not be in the past | `AddLendingModal.tsx` |
| 28 | Return handler no longer passes original lending notes as return notes (prevented note duplication) | `LendingsPage.tsx` |
| 29 | Backend now throws a distinct "out of stock" error when `available_quantity === 0` | `Backend/src/services/lendingService.ts` |
| 30 | `ReturnLendingData` interface simplified to match actual backend schema (`{ notes?: string }`) | `Frontend/src/services/lendingService.ts` |

### Auth & Session
| # | Fix | File |
|---|---| ---|
| 31 | 401 refresh loop fixed — redirects immediately when no refresh token exists instead of making a doomed POST | `Frontend/src/services/api.ts` |
| 32 | `POST /auth/change-password` backend endpoint created — verifies current password, hashes new one, logs activity | `Backend/src/app/api/auth/change-password/route.ts` |
| 33 | `authService.changePassword()` wired up — no longer throws "not implemented" | `Frontend/src/services/authService.ts` |
| 37 | `POST /auth/logout` endpoint created — logs activity on logout | `Backend/src/app/api/auth/logout/route.ts` |
| 38 | Default JWT expiry shortened from `7d` to `2h` — reduces stolen-token window | `Backend/src/lib/auth.ts` |
| 39 | `authService.logout()` now calls `POST /auth/logout` (with try/finally for storage cleanup) | `Frontend/src/services/authService.ts` |
| 40 | `AuthContext.logout` made async; delegates storage cleanup to `authService.logout()` | `Frontend/src/contexts/AuthContext.tsx` |
| 41 | `DashboardLayout.handleLogout` made async | `Frontend/src/components/DashboardLayout.tsx` |

### Type Fixes
| # | Fix | File |
|---|---|---|
| 34 | `Program.instructor` added to interface | `Backend/src/types/index.ts` |
| 35 | `Trainee.emergency_contact_name/phone` added to backend type + validator + `trainees/me` allowed fields | `Backend/src/types/index.ts`, `validators.ts`, `trainees/me/route.ts` |
| 36 | `Trainee.emergency_contact_name/phone` added to frontend service type — profile now reads/writes the real DB values | `Frontend/src/services/traineeService.ts`, `TraineeProfilePage.tsx` |

### DB Gaps Fixed
| # | Fix | File |
|---|---|---|
| 42 | `non_attendance_dates` table added to `COMPLETE-SETUP.sql` (DROP, CREATE, indexes, trigger) | `Backend/database/COMPLETE-SETUP.sql` |
| 43 | Mock achievements removed from `TraineeProfilePage` — empty state ("No achievements yet") shown instead | `Frontend/src/pages/TraineeProfilePage.tsx` |

### DB Migrations Added
| # | File | Detail |
|---|---|---|
| M1 | `Backend/database/add-emergency-contacts.sql` | Adds `emergency_contact_name VARCHAR(255)` and `emergency_contact_phone VARCHAR(50)` to `trainees` |


### Security Hardening (March 7, 2026 — see SECURITY-AUDIT.md for full detail)
| # | Fix | File |
|---|---|---|
| S1 | `POST /auth/register` now requires an existing admin session — unauthorized callers get 401/403 | `auth/register/route.ts` |
| S2 | `POST /api/upload` now requires authentication — unauthenticated uploads blocked | `upload/route.ts` |
| S3 | `GET /trainees/:id` now requires `requireRole(['admin', 'staff-trainees', 'staff-inventory'])` | `trainees/[id]/route.ts` |
| S4 | `GET /items/:id` now requires `requireRole(['admin', 'staff-inventory', 'staff-trainees'])` | `items/[id]/route.ts` |
| S5 | `GET /sessions/:id` now requires `requireRole(['admin', 'staff-trainees'])` | `sessions/[id]/route.ts` |
| S6 | JWT now stored in `HttpOnly` cookie; frontend uses `withCredentials: true`; no token in `localStorage` | `auth/login/route.ts`, `Frontend/src/services/api.ts`, `AuthContext.tsx` |
| S7 | JWT denylist implemented — logout inserts `jti` into `revoked_tokens` table; middleware checks denylist on every request | `auth/logout/route.ts`, `middleware/auth.ts`, `lib/auth.ts` |
| S8 | In-process rate limiter added — login: 10/15 min, register: 20/hr (per IP) | `utils/rateLimit.ts`, `auth/login/route.ts`, `auth/register/route.ts` |
| S9 | `GET /activity-logs` restricted to `requireRole(['admin'])` | `activity-logs/route.ts` |
| S10 | `PUT /trainees/me` restricted via `updateTraineeSelfSchema` — trainees can only update contact/address/emergency fields | `trainees/me/route.ts` |
| S11 | Programs `PUT` role fixed from non-existent `'staff'` to `['admin', 'staff-trainees']` | `programs/[id]/route.ts` |
| S12 | Magic byte validation added to file upload — JPEG/PNG/GIF/WebP/PDF/DOCX checked against raw buffer | `utils/fileUpload.ts` |
| S13 | Error handler now returns generic `'An unexpected error occurred'` to clients; full error logged server-side | `middleware/errorHandler.ts` |
| S14 | All 6 security headers added globally: `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `HSTS`, `Permissions-Policy`, `Content-Security-Policy` | `next.config.js` |
| S15 | PII stripped from `activityLogService.logAction` calls before persistence (email, phone, birth_date, address fields removed) | `trainees/route.ts`, `trainees/[id]/route.ts` |
| S16 | CORS middleware no longer sets a fallback `Access-Control-Allow-Origin` for unknown origins | `middleware/cors.ts` |
| S17 | `adminOperations` role enum corrected to `'admin' \| 'staff-inventory' \| 'staff-trainees' \| 'trainee'` | `lib/supabase-admin.ts` |
| S18 | `generateWeekendsForYear` is now idempotent — skips dates already in DB | `services/nonAttendanceDateService.ts` |
| S19 | Request body size limit explicitly configured; Zod `.max()` constraints added to all free-text fields | `next.config.js`, `utils/validators.ts` |


---

## ⚠️ Pending — Migrations Required

Run these against Supabase before using the corresponding features:

| File | Purpose |
|---|---|
| `Backend/database/add-external-borrower.sql` | Makes `lendings.trainee_id` nullable, adds `borrower_name` + `borrower_contact` |
| `Backend/database/add-emergency-contacts.sql` | Adds `emergency_contact_name` + `emergency_contact_phone` to `trainees` |
| `Backend/database/migrations/update-anomaly-schema.sql` | Migrates existing anomaly rows from old severity/status values to new ones; adds new columns (`category`, `anomaly_type`, `entity_type`, `entity_id`, `entity_identifier`, `recommendation`, `metadata`, etc.); updates CHECK constraints |
| `Backend/database/migrations/add-security-tables.sql` | Creates `revoked_tokens` table (JWT denylist) required for SEC-5 token revocation; includes RLS policy restricting access to service role only |

---

## � Anomaly Detection — Improvement Plan

> This section is a deep-dive plan based on a full read of the anomaly feature.
> Work items are ordered by priority. Critical bugs break the feature right now.

---

### AN-1 🔴 CRITICAL — Severity & Status Type Mismatch (feature is visually broken)

**Root cause:** The backend and frontend use completely different value sets for `severity` and `status`. No data ever matches the frontend's expected values, so filters return nothing, summary cards show zero, and severity badges are unstyled.

| Field | Backend (DB + service) | Frontend type + UI |
|---|---|---|
| `severity` | `'high'` \| `'medium'` \| `'low'` | `'critical'` \| `'warning'` \| `'info'` |
| `status` | `'pending'` \| `'resolved'` \| `'dismissed'` | `'open'` \| `'in_progress'` \| `'resolved'` \| `'dismissed'` |

**Fix options (choose one):**
- **(Recommended)** Align the backend to the frontend's richer vocabulary — update the DB `CHECK` constraint, update `anomalyService.ts` detection methods to use `'critical'`/`'warning'`/`'info'` and `'open'` instead of `'pending'`.
- Alternatively, add a mapping layer in `GET /anomalies` that transforms values before sending to the frontend.

**Files to change:**
- `Backend/database/COMPLETE-SETUP.sql` — update `CHECK` constraints on `anomalies.severity` and `anomalies.status`
- `Backend/src/services/anomalyService.ts` — update `detectQuantityDiscrepancies`, `detectOverdueLendings`, `detectTraineeNameEmailMismatch` to use new values
- `Backend/src/types/index.ts` — update `Anomaly.severity` and `Anomaly.status` union types

---

### AN-2 🔴 CRITICAL — Resolve Endpoint Uses Wrong Role (`'staff'` doesn't exist)

`POST /anomalies/:id/resolve` requires `['admin', 'staff']`. The system has no role called `'staff'` — only `'staff-inventory'` and `'staff-trainees'`. This means **only admins can resolve anomalies** right now.

**Fix:** Change `requireRole(request, ['admin', 'staff'])` → `requireRole(request, ['admin', 'staff-inventory', 'staff-trainees'])` in `Backend/src/app/api/anomalies/[id]/resolve/route.ts`.

---

### AN-3 🔴 CRITICAL — Scan Creates Duplicate Anomalies (no deduplication)

Every call to `POST /anomalies/scan` runs `detectQuantityDiscrepancies()`, `detectOverdueLendings()`, and `detectTraineeNameEmailMismatch()` unconditionally. Each detection method always calls `createAnomaly()` for every matching record — **with no check for whether that anomaly already exists as open/pending**. Running the scan twice creates two identical anomaly rows for item A, two for overdue lending B, etc.

**Fix:** Before inserting, each detection method should query for an existing open anomaly with the same `type` + entity ID. Options:
- Add a `UNIQUE` constraint on `(type, lending_id)` for overdue and `(type, item_id)` for quantity — DB will reject duplicates.
- Or: query first in the service (`SELECT id FROM anomalies WHERE type = $1 AND lending_id = $2 AND status NOT IN ('resolved','dismissed') LIMIT 1`), and skip creation if found; instead bump an `occurrence_count` or `last_occurrence_at`.

**Files:** `Backend/src/services/anomalyService.ts` — all three `detect*()` methods.

---

### AN-4 🔴 CRITICAL — Filter Parameters Don't Match (frontend and backend speak different languages) ✅ RESOLVED

The frontend's `AnomalyFilters` type sends:
```typescript
{ category: ['inventory', 'lending'], severity: ['critical'], status: ['open'], searchQuery: 'laptop', dateFrom: '2026-01-01', dateTo: '2026-03-01' }
```

The backend `GET /anomalies` reads:
```typescript
searchParams.get('type')   // single string
searchParams.get('severity') // single string
searchParams.get('start_date') / 'end_date'
// no: category, searchQuery, dateFrom, dateTo, or array values
```

**Fix:** Update `GET /anomalies` route to:
- Read `category` (add to backend query once schema has `category` column)
- Accept comma-separated `severity` and `status` to support multi-select: `severity=critical,warning`
- Accept `search` text query (Supabase `or` filter on `description`)
- Rename `start_date`/`end_date` to `dateFrom`/`dateTo` **or** update the frontend service to map them

**Files:** `Backend/src/app/api/anomalies/route.ts`, `Backend/src/services/anomalyService.ts`

**Resolution (March 2026):** `GET /anomalies/route.ts` now parses `category`, `severity`, and `status` as comma-separated arrays (e.g. `severity=critical,warning`), reads `dateFrom`/`dateTo` directly, and passes `search` through to the service's `ilike` filter. `anomalyService.getAllAnomalies()` accepts `category`, `severity`, `status` as `string | string[]` and uses Supabase `.in()` for array values.

---

### AN-5 🔴 CRITICAL — Summary Cards Always Show Zero

`getAnomalySummary()` in `Frontend/src/services/anomalyService.ts` throws `'not implemented'`. The `anomalyApi.ts` wrapper catches it silently and returns `{ total: 0, critical: 0, warning: 0, info: 0, open: 0, resolved: 0, dismissed: 0 }`. The `AnomalySummaryCards` component always shows zeros.

**Fix:** Implement `GET /anomalies/summary` backend endpoint. The backend already has `getAnomalyStats()` which does exactly this — just expose it as a route. Then unwire the frontend stub.

**New file:** `Backend/src/app/api/anomalies/summary/route.ts`
```typescript
// GET /api/anomalies/summary
export const GET = withErrorHandler(async (request) => {
  const authResult = requireAuth(request);
  if ('error' in authResult) return authResult.error;
  const stats = await anomalyService.getAnomalyStats();
  return successResponse(stats);
});
```
**Update:** `Frontend/src/services/anomalyService.ts` — unwire the throw, call `GET /anomalies/summary`.

---

### AN-6 🟡 HIGH — Backend `Anomaly` Type Missing Fields the Frontend Depends On ✅ RESOLVED

The frontend `Anomaly` interface has 20 fields. The backend `Anomaly` type and the DB table are missing most of them:

| Frontend field | Backend/DB | Impact |
|---|---|---|
| `category` | ❌ missing | Filters by category silently match nothing; category badge in table unset |
| `anomaly_type` | `type` (different name) | Frontend shows `undefined` for all type labels |
| `entity_type` | ❌ missing | Entity info section in detail modal is blank |
| `entity_id` | ❌ missing | No link to the affected record |
| `entity_identifier` | ❌ missing | Human-readable entity label always `'N/A'` |
| `recommendation` | ❌ missing | Recommendation card in detail modal never shows |
| `detection_logic` | ❌ missing | |
| `metadata` | ❌ missing | |
| `occurrence_count` | ❌ missing | Recurrence tracking not possible |
| `first_occurrence_at` | ❌ missing | |
| `last_occurrence_at` | ❌ missing | |
| `auto_resolved` | ❌ missing | |
| `detection_run_id` | ❌ missing | Run history linking not possible |

**Fix:** Create a DB migration and update the backend type to add all missing columns. Detection methods should populate `category`, `entity_type`, `entity_id`, `entity_identifier`, `recommendation` when creating anomalies.

**Resolution (March 2026):** All 13 missing fields are now present:
- `Backend/src/types/index.ts` `Anomaly` interface updated with `category`, `anomaly_type`, `entity_type`, `entity_id`, `entity_identifier`, `recommendation`, `detection_logic`, `metadata`, `auto_resolved`, `occurrence_count`, `first_occurrence_at`, `last_occurrence_at`, `detection_run_id`.
- `Backend/database/migrations/update-anomaly-schema.sql` adds all corresponding columns to the `anomalies` table with `ADD COLUMN IF NOT EXISTS` (safe to run on existing data).
- All three detection methods (`detectQuantityDiscrepancies`, `detectOverdueLendings`, `detectTraineeNameEmailMismatch`) now populate `category`, `anomaly_type`, `entity_type`, `entity_id`, `entity_identifier`, `severity`, `recommendation`, and `metadata` on every created anomaly.

---

### AN-7 🟡 HIGH — Missing Backend Endpoints (Partially Resolved)

| Endpoint | Frontend stub location | Status |
|---|---|---|
| `POST /anomalies/:id/reopen` | `anomalyService.reopenAnomaly()` | ✅ Implemented — `Backend/src/app/api/anomalies/[id]/reopen/route.ts` |
| `GET /anomalies/export` | `anomalyService.exportAnomaliesToCSV()` | ⚠️ Still missing — frontend throws `'Export anomalies endpoint not yet implemented'` |
| `GET /anomalies/runs` | `anomalyService.getDetectionRuns()` | ⚠️ Still missing — requires AN-10 (detection_runs table) first |
| `GET /anomalies/runs/:id` | `anomalyService.getDetectionRunById()` | ⚠️ Still missing |
| `GET /anomalies/config` | `anomalyService.getDetectionConfig()` | ⚠️ Still missing |
| `PUT /anomalies/config` | `anomalyService.updateDetectionConfig()` | ⚠️ Still missing |

---

### AN-8 🟡 HIGH — Scan Only Accessible to `admin` Role

`POST /anomalies/scan` uses `requireRole(request, ['admin'])`. Staff users who have `canTriggerDetection` permission can see the "Run Manual Scan" button (it's shown to `staff-inventory` per the roles config) but the API call will return `403 Forbidden`.

**Fix:** Change to `requireRole(request, ['admin', 'staff-inventory', 'staff-trainees'])` in `Backend/src/app/api/anomalies/scan/route.ts`.

---

### AN-9 🟡 HIGH — Weak Detection Rules (only 3, one is unreliable)

Current rules:
1. **`detectQuantityDiscrepancies`** — Flags items where `|quantity - available_quantity| > 10% of quantity`. Problem: a difference of 2 on a 10-unit item (20%) triggers even if 2 are legitimately on loan.
2. **`detectOverdueLendings`** — Correct concept, but no deduplication (see AN-3).
3. **`detectTraineeNameEmailMismatch`** — Very high false-positive rate. Many legitimate emails (school-issued, corporate, or personal) don't contain the person's name. This check should be removed or made opt-in/configurable.

**Suggested additional rules:**

| Rule | Category | Severity | Detection Logic |
|---|---|---|---|
| Item `available_quantity > quantity` | inventory | critical | `available_quantity > quantity` is logically impossible — data corruption |
| Lending with `quantity = 0` | lending | critical | A lending record that lent zero items is invalid data |
| Active trainee with no `program_id` | trainee | warning | Trainee is `active` but not enrolled in any program |
| Program past `end_date` still `active` | program | warning | `status = 'active'` but `end_date < NOW()` |
| Lending still `active` but trainee is `inactive` | lending | warning | Item lent to a trainee who was deactivated |
| Item `minimum_quantity` never set (NULL or 0) | inventory | info | Low-stock alerts won't fire for this item |

**File:** `Backend/src/services/anomalyService.ts` — add methods, wire into `runAllDetections()`.

---

### AN-10 🔵 MEDIUM — Detection Run History Not Persisted

`POST /anomalies/scan` returns a fake run object with `id: 'scan-${Date.now()}'` and doesn't write anything to a `detection_runs` table (that table doesn't exist). The `getDetectionRuns()` endpoint can never be built without the table.

**Fix:**
1. Create `detection_runs` table in a migration (id, started_at, completed_at, duration_seconds, total_anomalies_found, critical/warning/info counts, trigger_type, triggered_by, status, error_message).
2. Insert a `detection_runs` row at the start of the scan, update it on completion.
3. Set `detection_run_id` on each anomaly row created during that scan.
4. Implement `GET /anomalies/runs`.

---

### AN-11 🔵 MEDIUM — `AnomalyDashboardPage` Loads Summary and Anomalies in Parallel but Summary Silently Fails

In `loadData()`, `getAnomalySummary()` always throws and `anomalyApi.ts` silently replaces it with zeros. There's no visual indication to the user that summary stats are unavailable — they just see four cards with `0`s, which looks like "no problems" rather than "feature broken".

**Fix (short-term):** After AN-5 is done and the real endpoint exists, this resolves itself. Until then, show a skeleton/spinner rather than zeros while the summary is loading, and show an error state ("Stats unavailable") rather than zeros on failure.

**File:** `Frontend/src/components/AnomalySummaryCards.tsx` — add an `isError` prop and render a muted "Stats unavailable" state instead of misleading zeros.

---

### AN-12 🔵 MEDIUM — Bulk Actions Not Implemented

The anomaly table has no bulk selection. Staff can only resolve one anomaly at a time. For a full scan that returns 20+ overdue lendings, this is operationally inefficient.

**Fix:** Add checkbox column to `AnomalyTable`, a "Select all" header checkbox, and a bulk action toolbar ("Dismiss selected N", "Mark all as resolved").

**Backend:** Add `PATCH /anomalies/bulk` endpoint accepting `{ ids: string[], action: 'resolve' | 'dismiss', resolution_notes?: string }`.

---

### AN-13 🔵 MEDIUM — No Pagination on `GET /anomalies`

The endpoint fetches all anomaly rows with no limit. After a few dozen scans (with no deduplication — see AN-3), this table will grow to thousands of rows and the query will be very slow.

**Fix:** Add `page` and `limit` params to `GET /anomalies`. Frontend table should show a pager or infinite-scroll.

---

### AN-14 🔵 MEDIUM — `AnomalyResolutionModal` Sends `resolution_type` But Backend Ignores It

The modal collects `resolution_type: 'auto_fix' | 'manual' | 'dismiss'` but `resolveAnomalySchema` in `validators.ts` and `anomalyService.resolveAnomaly()` only use `status` and `resolution_notes` — `resolution_type` is silently discarded. The `'dismiss'` option should set `status = 'dismissed'`, not `status = 'resolved'`.

**Fix:** Update `resolveAnomalySchema` to accept `resolution_type`, and have the service set `status = 'dismissed'` when `resolution_type === 'dismiss'` and `status = 'resolved'` otherwise. Also store `resolution_type` in the DB if a column exists.

**Files:** `Backend/src/utils/validators.ts`, `Backend/src/services/anomalyService.ts`.

---

### Summary Table

| ID | Priority | Description | Status |
|---|---|---|---|
| AN-1 | 🔴 Critical | Severity + status type mismatch between backend and frontend | ✅ Done |
| AN-2 | 🔴 Critical | Resolve endpoint role bug — `'staff'` doesn't exist | ✅ Done |
| AN-3 | 🔴 Critical | Scan creates duplicate anomalies (no deduplication) | ✅ Done |
| AN-4 | 🔴 Critical | Filter params mismatch — frontend and backend don't align | ✅ Done |
| AN-5 | 🔴 Critical | Summary cards always show zero (endpoint not implemented) | ✅ Done |
| AN-6 | 🟡 High | Backend `Anomaly` type missing 13 fields the frontend uses | ✅ Done |
| AN-7 | 🟡 High | Missing backend endpoints (reopen, export, runs, config) | ⚠️ Partial — reopen done; export/runs/config still missing |
| AN-8 | 🟡 High | Manual scan blocked for non-admin roles (wrong role guard) | ✅ Done |
| AN-9 | 🟡 High | Only 3 detection rules; name-email rule causes false positives | Pending |
| AN-10 | 🔵 Medium | Detection run history not persisted to DB | Pending |
| AN-11 | 🔵 Medium | Summary cards show misleading zeros instead of error state | ✅ Done (endpoint now real) |
| AN-12 | 🔵 Medium | No bulk resolve/dismiss for multiple anomalies | Pending |
| AN-13 | 🔵 Medium | No pagination on `GET /anomalies` | Pending |
| AN-14 | 🔵 Medium | `resolution_type: 'dismiss'` not wired to set `status = 'dismissed'` | ✅ Done |

---

### Recommended Implementation Order

**Phase 1 — Make it work (fix what's broken)** ✅ Complete
1. ~~AN-2: Fix resolve endpoint role (`'staff'` → `'staff-inventory', 'staff-trainees'`)~~
2. ~~AN-8: Fix scan endpoint role~~
3. ~~AN-1: Align severity / status values (DB migration + backend service)~~
4. ~~AN-5: Implement `GET /anomalies/summary` (backend `getAnomalyStats()` already exists)~~
5. ~~AN-14: Wire `resolution_type: 'dismiss'` → `status = 'dismissed'`~~

**Phase 2 — Make it reliable** ✅ Complete
6. ~~AN-3: Add deduplication to all three detection methods~~
7. ~~AN-6: Add missing DB columns + update backend type + populate in detection methods~~
8. ~~AN-4: Fix filter parameter mapping (backend route + frontend service)~~
9. AN-9: Remove name-email mismatch rule; add 6 new detection rules — **still pending**

**Phase 3 — Make it complete** (remaining work)
10. AN-7 (remaining): Implement export, config, runs endpoints
11. AN-10: Create `detection_runs` table + persist scan history
12. AN-13: Add pagination to `GET /anomalies`
13. AN-12: Add bulk resolve/dismiss
14. ~~AN-11: Fix summary card error state~~ ✅ (endpoint now real; cards show live data)


### Auth
| # | Issue | Detail |
|---|---|---|
| A2 | ✅ JWT fully hardened | Tokens now stored in `HttpOnly` cookies (SEC-4). `POST /auth/logout` inserts the token's `jti` into `revoked_tokens` and clears the cookie (SEC-5). Default expiry is 2h. Rate limiting on login/register (SEC-6). |

### Trainee Registration
| # | Issue | Detail |
|---|---|---|
| R1 | `approveRegistration()` has no rollback | ✅ Already fixed — rollback exists in `registrationService.ts` |

### Scan Page
| # | Issue | Detail |
|---|---|---|
| S1 | No feedback when no sessions exist for today | ✅ Already handled — ScanPage shows "No sessions scheduled for today" in the session selector |

---

## 🟡 Feature Gaps (Backend Endpoints Missing)

These frontend service methods exist but call endpoints that haven't been built yet. Calling them currently throws "not yet implemented".

| Service | Missing Methods / Endpoints |
|---|---|
| `authService` | `POST /auth/refresh`, `POST /auth/forgot-password`, `POST /auth/reset-password` |
| `inventoryService` | `GET /items/stats`, `GET /items/low-stock`, `POST /items/:id/adjust`, `GET /items/export` |
| `lendingService` | `DELETE /lendings/:id`, `GET /lendings/stats`, `GET /lendings/overdue`, `GET /lendings/export` |
| `traineeService` | `GET /trainees/stats`, `GET /trainees/export` |
| `programService` | `GET /programs/stats` |
| `anomalyService` | `GET /anomalies/export`, `GET /anomalies/config`, `PUT /anomalies/config`, `GET /anomalies/runs`, `GET /anomalies/runs/:id`, bulk dismiss/auto-resolve — see Anomaly Improvement Plan above; `POST /anomalies/:id/reopen` ✅ now implemented |
| `reportService` | `GET /reports/trainees`, `GET /reports/programs`, analytics, PDF/CSV export |
| `activityLogService` | `GET /activity-logs/:id`, stats, user activity, entity activity, export |

---

## 🟡 Database Schema Gaps

| # | Issue | Fix Needed |
|---|---|---|
| D2 | ✅ `non_attendance_dates` added to `COMPLETE-SETUP.sql` | Done — table, indexes and trigger all present in the main setup script |
| D4 | ✅ Mock achievements removed | `TraineeProfilePage` now shows the "No achievements yet" empty state |

---

## 🔵 UX / Polish (Low Priority)

| Area | Improvement |
|---|---|
| ScanPage | Success sound / haptic on mobile after scan |
| ScanPage | Show trainee name + photo in scan result card |
| ScanPage | "Already marked" status when a trainee scans twice for same session |
| Items | Low-stock alert banner on `ItemsPage` and dashboard KPIs |
| Trainee Profile | Show current borrowed items in profile sidebar |
| Reports | Wire date-range filter to `getDashboardStats()` call |
| Reports | Replace hardcoded chart fallback data with real empty states |
| Programs | Show trainee count vs `max_trainees` as a progress bar on cards |
| Activity Logs | Switch from client-side filtering all records to server-side pagination |
| Non-Attendance Dates | Add calendar picker view alongside the list |
| Anomaly Detection | See dedicated Anomaly Improvement Plan section above |

