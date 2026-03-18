# Security Audit Report

**Project:** BMDC Training Management System  
**Scope:** Full-stack (Next.js 15 Backend API + React/Vite Frontend)  
**Audit Date:** 2025  
**Last Updated:** March 7, 2026  
**Method:** Static code analysis — all source files read and reviewed

---

## Revision History

| Date | Change |
|------|--------|
| 2025 | Initial audit — 24 vulnerabilities identified |
| March 7, 2026 | Follow-up review — 19 of 24 findings resolved; 5 remain open |

---

## Executive Summary

A full static-code security review was performed across the entire codebase. **24 vulnerabilities** were originally identified across authentication, authorization, data exposure, file handling, and infrastructure layers.

As of **March 7, 2026**, **19 findings have been resolved** through code changes. The table below reflects the current remediation status.

| Severity | Original Count | Resolved | Remaining |
|----------|---------------|----------|-----------|
| 🔴 Critical | 5 | 5 | 0 |
| 🟠 High | 8 | 8 | 0 |
| 🟡 Medium | 11 | 6 | 5 |
| **Total** | **24** | **19** | **5** |

### Remaining open findings (all Medium severity)

| ID | Title |
|----|-------|
| SEC-13 | Supabase anon key in frontend bundle — RLS audit required |
| SEC-14 | Sensitive data in console logs — cleanup incomplete |
| SEC-17 | No CSRF protection for cookie-based auth |
| SEC-20 | No password reset, email verification, or MFA |
| SEC-24 | Trainee self-registration accepts unverified emails |

---

## 🔴 Critical

---

### SEC-1 — Open Registration Allows Attacker to Create Admin Accounts  ✅ RESOLVED

**File:** `Backend/src/app/api/auth/register/route.ts`  
**Attack Vector:** Unauthenticated HTTP POST

**Description:**  
The registration validator accepts `role` as a user-supplied field:

```ts
// validators.ts — registerSchema
role: z.enum(['admin', 'staff-inventory', 'staff-trainees', 'trainee'])
       .optional()
       .default('staff-inventory'),
```

The endpoint `POST /api/auth/register` has **no authentication middleware**. Any outside attacker can POST:

```json
{
  "email": "attacker@evil.com",
  "username": "attacker",
  "password": "Passw0rd!",
  "role": "admin"
}
```

This creates a full `admin` account with no approval, no invite, and no notification.

**Impact:** Complete system takeover. Admin role has access to all data, all user management, and all destructive operations.

**Fix:**  
- Remove `role` from the registration schema entirely, or restrict it to `trainee` only.  
- If staff/admin accounts need to be created, require an existing `admin` session and enforce it with `requireRole(request, ['admin'])`.

```ts
// Remove role from registerSchema — hard-code it server-side:
role: 'staff-inventory' // or 'trainee' for public self-registration
```

**Resolution (March 2026):** `POST /api/auth/register` now calls `requireRole(request, ['admin'])` as its first action. The schema still accepts a `role` field, but the endpoint is completely inaccessible without a valid admin session. Any unauthenticated or non-admin request receives a `401/403` before the body is even parsed.

---

### SEC-2 — File Upload Endpoint Has No Authentication  ✅ RESOLVED
export async function POST(request: NextRequest) {
  // formData is parsed, file is saved directly
}
```

Combined with SEC-12 (extension-only validation, no content inspection), an unauthenticated attacker can upload files with arbitrary binary content under an allowed extension name.

**Impact:** Server disk exhaustion (DoS), upload of malicious content, potential for stored XSS via SVG uploads.

**Fix:**  
Add `requireAuth` as the first statement in the POST handler:

```ts
export async function POST(request: NextRequest) {
  const authError = await requireAuth(request);
  if (authError) return authError;
  // ... rest of handler
}
```

**Resolution (March 2026):** `POST /api/upload/route.ts` now calls `requireAuth(request)` as its first statement. Unauthenticated requests receive `401` before any file processing occurs.

---

### SEC-3 — `GET /api/trainees/:id` Exposes Full PII Without Authentication  ✅ RESOLVED

**File:** `Backend/src/app/api/trainees/[id]/route.ts`  
**Attack Vector:** Unauthenticated HTTP GET

**Description:**  
The GET handler in the trainees `[id]` route does not call `requireAuth`. The trainee record includes full personal identifying information: name, email, phone number, birth date, home address (province/municipality/barangay/street), civil status, employment status, disability, emergency contact name and phone.

Any person who knows (or guesses) a trainee UUID can retrieve all of this PII without a session.

**Impact:** Full PII data breach for every trainee in the system. Violates data privacy laws (e.g., RA 10173 Data Privacy Act of the Philippines).

**Fix:**  
Add `requireAuth` at the top of the GET handler. Staff-trainees and admin roles should be the only ones allowed to retrieve other trainees' full records. A trainee should only be able to read their own record.

**Resolution (March 2026):** `GET /api/trainees/[id]/route.ts` now calls `requireRole(request, ['admin', 'staff-trainees', 'staff-inventory'])`. Unauthenticated callers and trainee-role users receive `401/403`.

---

### SEC-4 — JWT Tokens Stored in `localStorage` Are Vulnerable to XSS Theft  ✅ RESOLVED

**File:** `Frontend/src/contexts/AuthContext.tsx`, `Frontend/src/services/`  
**Attack Vector:** Cross-Site Scripting (XSS) → token exfiltration

**Description:**  
Authentication tokens are stored in `localStorage` under the key `auth_token`:

```ts
localStorage.setItem('auth_token', token);
```

Any JavaScript executing in the browser context — from an XSS injection, a compromised third-party script, or a browser extension — can read this value with `localStorage.getItem('auth_token')` and exfiltrate it to an attacker's server. The 2-hour token lifetime gives a sufficient window for misuse.

**Impact:** Full account takeover for any user whose token is stolen. Particularly dangerous for admin accounts.

**Fix (recommended):** Migrate token storage to `HttpOnly` cookies set by the backend. `HttpOnly` cookies are inaccessible to JavaScript entirely.

```ts
// Backend: set cookie on login success
response.cookies.set('auth_token', token, {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge: 60 * 60 * 2 // 2 hours
});
```

This requires removing the `Authorization: Bearer` header pattern from frontend Axios calls and instead relying on cookie transmission.

**Resolution (March 2026):** The frontend Axios client (`Frontend/src/services/api.ts`) now uses `withCredentials: true` and no longer reads or writes `auth_token` from `localStorage`. The backend login route sets the JWT in an `HttpOnly` cookie. `AuthContext.tsx` stores only a non-sensitive user profile object (`bmdc-user`) in localStorage — no token is present. The `Authorization: Bearer` header pattern has been removed from all frontend API calls.

---

### SEC-5 — No Token Revocation: Logout Does Not Invalidate JWTs  ✅ RESOLVED

**File:** `Backend/src/app/api/auth/logout/route.ts`  
**Attack Vector:** Stolen/leaked token remains valid after logout

**Description:**  
The logout endpoint only logs an activity record. It does not invalidate the JWT. A stolen token — from a network intercept, logs, a shared clipboard, or XSS (SEC-4) — remains fully valid for up to 2 hours regardless of the user having logged out.

```ts
// logout/route.ts — just logs activity, no token invalidation
await activityLogService.logAction(userId, 'logout', 'user', userId, {});
return successResponse({ message: 'Logged out successfully' });
```

**Impact:** Stolen tokens cannot be revoked, allowing persistent unauthorized access even after the legitimate user has closed their session.

**Fix:**  
Implement a token denylist (e.g., a `revoked_tokens` table in Supabase or an in-memory Redis set) keyed by JWT `jti` claim. On logout, insert the `jti`. On every authenticated request, check the denylist before accepting the token.

Alternatively, switch to short-lived tokens (15 minutes) with refresh tokens stored in `HttpOnly` cookies.

**Resolution (March 2026):** The logout route now extracts the JWT's `jti` claim and inserts it into the `revoked_tokens` Supabase table. The `authenticateUser` / `requireAuth` middleware queries this table on every request; a revoked `jti` causes immediate `401`. The logout response also clears the `auth_token` cookie (`maxAge: 0`). The `generateToken` function in `auth.ts` now stamps a `jti` on every issued token via `crypto.randomBytes(16)`.

---

## 🟠 High

---

### SEC-6 — No Rate Limiting on Authentication Endpoints  ✅ RESOLVED

**Files:** `Backend/src/app/api/auth/login/route.ts`, `/auth/register/route.ts`, `/trainees/register/route.ts`  
**Attack Vector:** Brute-force and credential stuffing

**Description:**  
The login, registration, and trainee self-registration endpoints have zero rate limiting. An attacker can make unlimited requests per second.

- **Brute-force passwords:** Try 10,000 common passwords against any known email.
- **Account enumeration:** Different error messages for "wrong password" vs "email not found" allow mapping which emails are registered.
- **Spam registration:** Programmatically create thousands of pending trainee accounts.

**Fix:**  
Apply rate limiting middleware — for example, via a Supabase Edge Function rate limit, an upstream Nginx/Cloudflare rule, or a package such as `next-rate-limit`. Minimum recommended: **5 attempts per IP per 15 minutes** for login, **10 registrations per IP per hour**.

**Resolution (March 2026):** An in-process rate limiter (`Backend/src/utils/rateLimit.ts`) was implemented using an in-memory `Map` with TTL-based eviction. Login is limited to **10 attempts per IP per 15 minutes**; staff/admin registration is limited to **20 per IP per hour**. The limiter extracts IP from `x-forwarded-for` / `x-real-ip` headers. Note: this is a single-process implementation — a shared store (Redis / Supabase) is needed for multi-instance deployments.

---

### SEC-7 — Activity Logs Accessible by Any Authenticated User  ✅ RESOLVED

**File:** `Backend/src/app/api/activity-logs/route.ts`  
**Attack Vector:** Authenticated request with a low-privilege (trainee) token

**Description:**  
`GET /api/activity-logs` uses `requireAuth` (any valid session), not `requireRole(['admin'])`. Any trainee can call this endpoint and retrieve the full audit trail of the system: every admin login, every trainee record update, every item change, and every permission modification.

```ts
// activity-logs/route.ts
const authResult = await requireAuth(request); // any role allowed!
```

**Impact:** Leaks admin activity patterns to trainees. Exposes the identities and actions of all staff accounts.

**Fix:**  
Replace `requireAuth` with `requireRole(request, ['admin'])` on all activity log endpoints.

**Resolution (March 2026):** `GET /api/activity-logs/route.ts` now uses `requireRole(request, ['admin'])`. Non-admin tokens receive `403`.

---

### SEC-8 — `GET /api/items/:id` Exposes Item Data Without Authentication  ✅ RESOLVED

**File:** `Backend/src/app/api/items/[id]/route.ts`  
**Attack Vector:** Unauthenticated HTTP GET

**Description:**  
The GET handler for a specific item by ID does not call `requireAuth`. Inventory data (item names, quantities, locations, conditions, QR codes) is accessible to any unauthenticated caller.

**Fix:**  
Add `requireAuth` at the top of the GET handler for `items/[id]`.

**Resolution (March 2026):** `GET /api/items/[id]/route.ts` now calls `requireRole(request, ['admin', 'staff-inventory', 'staff-trainees'])`. Unauthenticated requests receive `401`.

---

### SEC-9 — `GET /api/sessions/:id` Exposes Session Data Without Authentication  ✅ RESOLVED

**File:** `Backend/src/app/api/sessions/[id]/route.ts`  
**Attack Vector:** Unauthenticated HTTP GET

**Description:**  
Same pattern as SEC-8. Training session details (schedule, trainee lists, instructor assignments) are exposed without authentication.

**Fix:**  
Add `requireAuth` at the top of the GET handler for `sessions/[id]`.

**Resolution (March 2026):** `GET /api/sessions/[id]/route.ts` now calls `requireRole(request, ['admin', 'staff-trainees'])`. Unauthenticated requests receive `401`.

---

### SEC-10 — Trainee Can Modify Their Own Status, Program, and Classification  ✅ RESOLVED

**File:** `Backend/src/app/api/trainees/me/route.ts`  
**Attack Vector:** Authenticated trainee session — self-escalation

**Description:**  
The `PUT /api/trainees/me` handler uses `updateTraineeSchema`, which is `createTraineeSchema.partial()` — every field is optional and accepted. This means a logged-in trainee can PATCH themselves to change their own `status`, `program_id`, `classification`, or any other trainee field by including it in the request body.

```ts
// Trainee can send:
{ "status": "active", "program_id": "<different-program-uuid>" }
```

**Impact:** Trainees can enroll themselves in different programs, reactivate dropped status, or modify their own classification to affect eligibility calculations.

**Fix:**  
Create a `updateTraineeSelfSchema` that only permits the specific fields trainees are allowed to update (e.g., emergency contact, phone number) and use it in the `PUT /trainees/me` handler.

**Resolution (March 2026):** A dedicated `updateTraineeSelfSchema` (defined in `trainees/me/route.ts`) restricts self-updates to: `phone`, `province`, `municipality`, `barangay`, `street`, `photo_path`, `emergency_contact_name`, `emergency_contact_phone`. Fields such as `status`, `program_id`, and `classification` are not accepted by this schema. Any attempt to include them is silently ignored by Zod's `.strip()` default.

---

### SEC-11 — `PUT /api/programs/:id` Checks for Non-Existent Role `'staff'`  ✅ RESOLVED

**File:** `Backend/src/app/api/programs/[id]/route.ts`  
**Attack Vector:** Logic error causing unintended access lockout

**Description:**  
The role check on program update uses:

```ts
requireRole(request, ['admin', 'staff'])
```

The role `'staff'` does not exist in the system. Valid roles are `admin`, `staff-inventory`, `staff-trainees`, and `trainee`. This means `staff-trainees` users — who should be able to manage programs — cannot update any program, while the incorrect string `'staff'` would never match any real user token.

**Impact:** `staff-trainees` users are silently locked out of program management. Depending on context, this could also mask an escalation if a token were crafted with role `'staff'`.

**Fix:**  
```ts
requireRole(request, ['admin', 'staff-trainees'])
```

**Resolution (March 2026):** `PUT /api/programs/[id]/route.ts` now uses `requireRole(request, ['admin', 'staff-trainees'])`. The incorrect `'staff'` string has been removed.

---

### SEC-12 — File Upload Validates Extension Only, Not File Content  ✅ RESOLVED

**File:** `Backend/src/utils/fileUpload.ts`  
**Attack Vector:** Malicious file disguised as image

**Description:**  
`validateFileType` checks only the file extension string:

```ts
const ext = path.extname(filename).toLowerCase();
if (!allowedExtensions[category].includes(ext)) { ... }
```

An attacker can rename any file (e.g., an HTML file containing XSS, an SVG with embedded JavaScript, or binary data) to have a `.jpg` or `.png` extension and it will pass validation. If these files are later served back through a web server, `.svg` files in particular can execute JavaScript in the browser.

**Impact:** Stored XSS via SVG upload, content injection, potential for server-side processing exploits if image libraries parse files.

**Fix:**  
- Read the first few bytes (magic bytes) of the uploaded file and verify them against the expected file signature (e.g., JPEG starts with `FF D8 FF`, PNG starts with `89 50 4E 47`).  
- Alternatively, use a library such as `file-type` for reliable MIME detection from content.  
- Block SVG uploads unless strictly necessary (SVGs can run JavaScript).

**Resolution (March 2026):** `Backend/src/utils/fileUpload.ts` now defines `IMAGE_MAGIC_BYTES` and `DOCUMENT_MAGIC_BYTES` signature tables. Before any file is written to disk, the raw buffer is checked against the expected magic bytes. A JPEG renamed to `.png` or an HTML file renamed to `.jpg` is rejected. SVG is not present in the allowed extension list. The WebP RIFF header check is also included.

---

### SEC-13 — Supabase Anon Key Bundled Into Frontend JavaScript  ⚠️ OPEN

**File:** `Frontend/src/lib/supabase.ts` (uses `NEXT_PUBLIC_SUPABASE_ANON_KEY`)  
**Attack Vector:** Direct Supabase REST/GraphQL access bypassing the API layer

**Description:**  
The Supabase anon key is prefixed with `NEXT_PUBLIC_`, meaning it is compiled into the frontend JavaScript bundle and visible to anyone who opens DevTools.

With the anon key and the Supabase project URL, any user can:
- Query Supabase tables directly via REST or the Supabase JS client
- Bypass all backend validation, role checks, and business logic
- Access any table that does not have strict Row Level Security (RLS) policies

**Impact:** If RLS is not correctly configured on every table, attackers can read and write data directly to the database, bypassing the entire API layer.

**Fix:**  
- Audit and enforce RLS policies on every Supabase table — assume the anon key is public.  
- In `supabase/policies.sql`, verify every table has `ENABLE ROW LEVEL SECURITY` and restrictive policies.  
- Consider whether the frontend actually needs a direct Supabase client (it appears all data flows through the backend API). If not, remove the frontend Supabase client entirely.

**Status (March 2026):** Partially mitigated. The frontend application no longer instantiates a Supabase JS client — all data access flows through the backend API. However, the `VITE_SUPABASE_ANON_KEY` environment variable may still be referenced in the build configuration and bundled into the frontend JavaScript. A full RLS audit of `Backend/database/policies.sql` is still required to confirm that every table is protected even if the key is obtained. **This finding remains open until the RLS audit is complete.**

---

## 🟡 Medium

---

### SEC-14 — Sensitive PII Written to Console Logs  ⚠️ OPEN

**Files:**  
- `Backend/src/app/api/trainees/[id]/route.ts` — logs full update request body including PII  
- `Backend/src/app/api/items/[id]/route.ts` — logs full item PUT request body  

**Description:**  
Multiple route handlers write request bodies containing PII to `console.log`:

```ts
console.log('📝 Update trainee request:', { id, body });
console.log('🔍 PUT /api/items/:id - Request body:', body);
```

In any hosted environment, console output is captured by log aggregation systems (e.g., Vercel logs, Fly.io logs, CloudWatch). Trainee names, phone numbers, addresses, and birth dates may be stored in plaintext in external log services.

**Fix:**  
Remove all `console.log` calls that include request bodies or user data. Use the existing `logger` utility (which suppresses debug output in production) and never pass raw body objects to log calls.

**Status (March 2026):** Partially mitigated. PII stripping was added to `trainees` route handlers before activity log calls (SEC-18 fix covers the log persistence path). However, individual `console.log(body)` / `console.log('📝 Update trainee request:', ...)` calls have not been fully audited across all route files. A sweep to replace all remaining raw-body `console.log` calls with the `logger` utility is still needed. **This finding remains open.**

---

### SEC-15 — Internal Error Messages Returned to Clients  ✅ RESOLVED

**File:** `Backend/src/middleware/errorHandler.ts`  
**Attack Vector:** Trigger server errors to enumerate internal structure

**Description:**  
`withErrorHandler` returns `error.message` directly to the HTTP client for all unhandled `Error` instances:

```ts
if (error instanceof Error) {
  return errorResponse(error.message, 400); // raw DB error messages exposed
}
```

PostgreSQL and Supabase errors include constraint names, table names, column names, and foreign key details. An attacker can deliberately trigger constraint violations to map the database schema.

**Fix:**  
Log the full error server-side and return a generic message to the client:

```ts
if (error instanceof Error) {
  logger.error('Unhandled error', error);
  return errorResponse('An unexpected error occurred', 500);
}
```

**Resolution (March 2026):** `withErrorHandler` in `errorHandler.ts` now calls `logger.error` for all unhandled errors and returns the generic string `'An unexpected error occurred'` to the client. A narrow allowlist of safe, non-schema-leaking messages (e.g., "A user with this email already exists") is permitted through to improve UX without exposing internals.

---

### SEC-16 — No Security Response Headers  ✅ RESOLVED

**File:** `Backend/next.config.js`  
**Attack Vector:** Clickjacking, MIME sniffing, content injection

**Description:**  
The application sets no security-related HTTP response headers:

- No `Content-Security-Policy` — allows inline scripts, enables XSS escalation
- No `X-Frame-Options` — pages can be embedded in iframes (clickjacking)
- No `X-Content-Type-Options: nosniff` — browsers may MIME-sniff uploaded files
- No `Strict-Transport-Security` — no enforcement of HTTPS in production
- No `Referrer-Policy` — full URLs sent to third parties in Referer headers
- No `Permissions-Policy` — no restriction on browser feature access

**Fix:**  
Add security headers in `next.config.js`:

```js
const securityHeaders = [
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  {
    key: 'Content-Security-Policy',
    value: "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:;"
  },
];

module.exports = {
  async headers() {
    return [{ source: '/(.*)', headers: securityHeaders }];
  }
};
```

**Resolution (March 2026):** All six headers are now set globally in `Backend/next.config.js` via the `headers()` export: `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, and a `Content-Security-Policy` covering `default-src`, `script-src`, `style-src`, `img-src`, `font-src`, `connect-src`, and `frame-ancestors`.

---

### SEC-17 — No CSRF Protection on State-Changing Endpoints  ⚠️ OPEN

**Attack Vector:** Cross-Site Request Forgery from a malicious website

**Description:**  
All state-changing endpoints (POST/PUT/DELETE) rely solely on the JWT in the `Authorization` header. While `Authorization` headers are not sent automatically by browsers, this protection only holds if tokens stay in `localStorage`. If the system is ever migrated to cookies (which is the recommended fix for SEC-4), CSRF becomes an immediate critical vulnerability.

Additionally, the current CORS configuration (SEC-19) has an unsafe fallback, which weakens the origin-based defense.

**Fix:**  
Implement CSRF tokens for cookie-based auth, or ensure `SameSite=Strict` is set on any auth cookies.

**Status (March 2026):** The system has been migrated to HttpOnly cookie authentication (SEC-4 fix), which makes CSRF an active concern. The auth cookie is not yet confirmed to have `SameSite=Strict`, and no CSRF token mechanism has been added. **This finding remains open** and should be addressed before the cookie-based auth goes to production.

---

### SEC-18 — Full PII Written Into Activity Log Records  ✅ RESOLVED

**File:** `Backend/src/services/activityLogService.ts`, all route handlers calling `logAction`  
**Attack Vector:** Privilege escalation via activity log read access

**Description:**  
Activity log entries store the complete `validatedData` object in the `details` JSONB column:

```ts
await activityLogService.logAction(userId, 'create', 'trainee', trainee.id, validatedData);
```

`validatedData` for a trainee create includes: full name, email, phone, address, birth date, civil status, educational attainment, emergency contacts, disability, and employment status.

Anyone with database read access — including any Supabase user with the anon key if RLS is misconfigured (see SEC-13) — can access this PII through the `activity_logs` table.

**Fix:**  
Strip or hash PII fields before writing to the activity log `details`:

```ts
const { email, phone, birth_date, ...safeFields } = validatedData;
await activityLogService.logAction(userId, 'create', 'trainee', trainee.id, safeFields);
```

**Resolution (March 2026):** `POST /api/trainees` and `PUT /api/trainees/[id]` now destructure and discard PII fields (`email`, `phone`, `birth_date`, `street`, `province`, `municipality`, `barangay`) before calling `activityLogService.logAction`, passing only the safe remainder.

---

### SEC-19 — CORS Fallback Sends Permissive `Access-Control-Allow-Origin` for Unknown Origins  ✅ RESOLVED

**File:** `Backend/src/middleware/cors.ts` (inferred from context)  
**Attack Vector:** Cache poisoning, browser same-origin relaxation confusion

**Description:**  
When the request `Origin` is not in the allowlist, the CORS middleware falls back to returning `ALLOWED_ORIGINS[0]` (`http://localhost:3000`) as the `Access-Control-Allow-Origin` header value, rather than omitting the header entirely. This means:

- Responses to unknown origins still include a permissive `Access-Control-Allow-Origin` header.
- CDNs or reverse proxies that cache responses may serve this header to all clients, weakening same-origin enforcement.

**Fix:**  
When origin is not in the allowlist, do **not** set `Access-Control-Allow-Origin` at all, or explicitly set it to `null`:

```ts
if (!allowedOrigins.includes(origin)) {
  // Do not set ACAO header — browser will block the request
  return response; // no CORS header
}
```

**Resolution (March 2026):** `Backend/src/middleware/cors.ts` (`addCorsHeaders`) now only sets `Access-Control-Allow-Origin` when the request `Origin` is present in `ALLOWED_ORIGINS`. For unknown origins the header is omitted entirely, so browsers enforce the same-origin policy. The old fallback to `ALLOWED_ORIGINS[0]` has been removed.

---

### SEC-20 — No Password Reset, No Email Verification, No MFA  ⚠️ OPEN

**Attack Vector:** Account compromise with no recovery path

**Description:**  
The system has no:
- Forgot-password / password reset flow
- Email verification on registration (emails are accepted and stored without confirmation)
- Multi-factor authentication

A compromised account cannot be recovered without direct database access. Unverified emails allow anyone to register with another person's email address.

**Fix (priority order):**  
1. Add email verification on registration (Supabase has built-in email verification).  
2. Add a password reset endpoint that sends a time-limited reset link to the registered email.  
3. Consider TOTP-based MFA for admin accounts.

**Status (March 2026):** No changes made. No password reset flow, email verification, or MFA exists. **This finding remains open.**

---

### SEC-21 — `supabase-admin.ts` Uses Outdated/Wrong Role Enum  ✅ RESOLVED

**File:** `Backend/src/lib/supabase-admin.ts`  
**Attack Vector:** Logic error creating users with unrecognized roles

**Description:**  
The `adminOperations.createUser` function uses an old role enum:

```ts
role: 'admin' | 'staff' | 'viewer'
```

The actual system roles are `admin`, `staff-inventory`, `staff-trainees`, `trainee`. Any call through this path would assign roles that do not match the authorization checks in `requireRole`, potentially creating users that pass some checks and fail others unpredictably.

**Fix:**  
Update the type annotation:

```ts
role: 'admin' | 'staff-inventory' | 'staff-trainees' | 'trainee'
```

**Resolution (March 2026):** Both `createUser` and `updateUserRole` in `Backend/src/lib/supabase-admin.ts` now use the correct union type `'admin' | 'staff-inventory' | 'staff-trainees' | 'trainee'`.

---

### SEC-22 — Bulk Record Generation Without Adequate Guards  ✅ RESOLVED

**File:** `Backend/src/app/api/non-attendance-dates/route.ts`  
**Attack Vector:** Authenticated admin — resource exhaustion via bulk insert

**Description:**  
The `generate_weekends` feature accepts a `year` parameter validated only within `2020–2100`. For a single year, this generates approximately 104 Saturday/Sunday records. An admin can call this endpoint repeatedly in a loop, or submit years `2020-2100` one after another, generating thousands of records.

While this requires admin authentication, it represents an easy denial-of-service from a compromised admin account against the database.

**Fix:**  
Add idempotency: check whether weekends for the given year have already been generated before inserting. Add a maximum records per request limit.

**Resolution (March 2026):** `nonAttendanceDateService.generateWeekendsForYear` now queries `non_attendance_dates` for existing records in the target year before inserting. Only dates not already in the table are inserted (`newDates = weekendDates.filter(d => !existingSet.has(d))`). Calling the endpoint repeatedly for the same year is now a no-op.

---

### SEC-23 — No Request Body Size Limit Beyond Framework Default  ✅ RESOLVED

**Attack Vector:** Large payload DoS against Next.js API routes

**Description:**  
Next.js has a default body size limit of 4MB for JSON routes. Endpoints that accept unbounded text fields (descriptions, notes, metadata) or base64-encoded images in JSON could be sent payloads close to or at this limit, repeatedly, to exhaust server CPU and memory during parsing and validation.

**Fix:**  
Explicitly configure body size limits in `next.config.js` and add Zod string length limits on all free-text fields in validation schemas.

**Resolution (March 2026):** `Backend/next.config.js` now sets `experimental.serverActions.bodySizeLimit: '10mb'` (tuned for the file upload use-case). Zod schemas in `validators.ts` include `.max()` constraints on all string fields (name ≤ 255, description ≤ 1000, category ≤ 100, unit ≤ 50, location ≤ 255, etc.).

---

### SEC-24 — Trainee Self-Registration Accepts Unverified Email Addresses  ⚠️ OPEN

**File:** `Backend/src/app/api/trainees/register/route.ts`  
**Attack Vector:** Email enumeration and identity spoofing

**Description:**  
The public trainee self-registration endpoint creates a pending account for any submitted email without sending a verification challenge. An attacker can:

1. Register thousands of pending accounts using other people's email addresses.  
2. Enumerate valid email addresses by observing different error responses for "email already exists."  
3. Block a legitimate trainee from registering by pre-registering with their email.

**Fix:**  
Send a verification email (via Supabase Auth email or an SMTP provider) before creating the account record. Return the same generic response regardless of whether the email exists, to prevent enumeration.

**Status (March 2026):** No changes made. Pending trainee accounts are still created without email verification. **This finding remains open.**

---

## Summary Remediation Roadmap

### Status as of March 7, 2026

| ID | Vulnerability | Severity | Status |
|----|--------------|----------|--------|
| SEC-1 | Admin self-registration | 🔴 Critical | ✅ Resolved |
| SEC-2 | Unauthenticated file upload | 🔴 Critical | ✅ Resolved |
| SEC-3 | Unauthenticated trainee PII | 🔴 Critical | ✅ Resolved |
| SEC-4 | localStorage token storage | 🔴 Critical | ✅ Resolved |
| SEC-5 | No token revocation | 🔴 Critical | ✅ Resolved |
| SEC-6 | No rate limiting on auth | 🟠 High | ✅ Resolved |
| SEC-7 | Activity logs open to trainees | 🟠 High | ✅ Resolved |
| SEC-8 | Unauthenticated item data | 🟠 High | ✅ Resolved |
| SEC-9 | Unauthenticated session data | 🟠 High | ✅ Resolved |
| SEC-10 | Trainee can self-modify role | 🟠 High | ✅ Resolved |
| SEC-11 | Wrong role string `'staff'` | 🟠 High | ✅ Resolved |
| SEC-12 | Extension-only file validation | 🟠 High | ✅ Resolved |
| SEC-13 | Anon key in frontend bundle | 🟡 Medium | ⚠️ Open — RLS audit needed |
| SEC-14 | PII in console logs | 🟡 Medium | ⚠️ Open — partial cleanup |
| SEC-15 | Internal errors leaked | 🟡 Medium | ✅ Resolved |
| SEC-16 | No security headers | 🟡 Medium | ✅ Resolved |
| SEC-17 | No CSRF protection | 🟡 Medium | ⚠️ Open — cookie auth live |
| SEC-18 | PII in activity logs | 🟡 Medium | ✅ Resolved |
| SEC-19 | CORS fallback misconfiguration | 🟡 Medium | ✅ Resolved |
| SEC-20 | No password reset / MFA | 🟡 Medium | ⚠️ Open |
| SEC-21 | Wrong admin role enum | 🟡 Medium | ✅ Resolved |
| SEC-22 | Bulk weekend generation | 🟡 Medium | ✅ Resolved |
| SEC-23 | No request size limits | 🟡 Medium | ✅ Resolved |
| SEC-24 | Unverified trainee email | 🟡 Medium | ⚠️ Open |

### Remaining Work

| ID | Next Action |
|----|-------------|
| SEC-13 | Run a full audit of `Backend/database/policies.sql` — verify every table has `ENABLE ROW LEVEL SECURITY` with least-privilege policies. Remove `VITE_SUPABASE_ANON_KEY` from the frontend `.env` if the frontend Supabase client is confirmed unused. |
| SEC-14 | Grep all route handlers for `console.log` calls that pass request bodies or user data; replace with the `logger` utility. |
| SEC-17 | Add `SameSite=Strict` to the `auth_token` cookie in the login response. For full CSRF protection, implement a CSRF token (double-submit cookie or `X-CSRF-Token` header). |
| SEC-20 | Integrate Supabase Auth email verification, or add an SMTP-based verification flow before activating new staff accounts. Add a password reset endpoint with time-limited tokens. |
| SEC-24 | Return the same generic response for both existing and new emails on the trainee self-registration endpoint. Send a confirmation email before creating the pending account record. |

---

## Notes

- This audit was performed by static code analysis only. A live penetration test (fuzzing, authenticated scanning, dependency vulnerability checks via `npm audit`) would likely surface additional findings.
- Run `npm audit` in both `Backend/` and `Frontend/` to check for known CVEs in third-party dependencies.
- Review all Supabase RLS policies in `Backend/database/policies.sql` and verify every table has RLS enabled with least-privilege policies.
- Ensure `.env` files containing `SUPABASE_SERVICE_ROLE_KEY` and `JWT_SECRET` are never committed to version control. Verify `.gitignore` covers all `.env*` files in both `Backend/` and `Frontend/`.
