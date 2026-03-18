# 🔒 SECURITY SYSTEM
## Comprehensive Security Implementation for BMDC

---

## 📖 Table of Contents
1. [Security Overview](#security-overview)
2. [Authentication & Authorization](#authentication--authorization)
3. [Password Security](#password-security)
4. [Session Management](#session-management)
5. [Data Protection](#data-protection)
6. [API Security](#api-security)
7. [Input Sanitization](#input-sanitization)
8. [Rate Limiting](#rate-limiting)
9. [File Upload Security](#file-upload-security)
10. [Security Headers](#security-headers)
11. [Audit Logging](#audit-logging)
12. [Common Vulnerabilities Protection](#common-vulnerabilities-protection)
13. [Security Checklist](#security-checklist)
14. [Implementation Guide](#implementation-guide)

---

## 🎯 Security Overview

The BMDC system implements **multi-layered security** to protect against common threats:

```
┌─────────────────────────────────────────────┐
│  LAYER 1: Network Security                  │
│  → HTTPS/TLS encryption                     │
│  → Firewall configuration                   │
│  → DDoS protection                          │
└──────────────┬──────────────────────────────┘
               ↓
┌─────────────────────────────────────────────┐
│  LAYER 2: Authentication & Authorization    │
│  → JWT tokens                               │
│  → Role-based access control                │
│  → Session management                       │
└──────────────┬──────────────────────────────┘
               ↓
┌─────────────────────────────────────────────┐
│  LAYER 3: Input Validation & Sanitization   │
│  → SQL injection prevention                 │
│  → XSS protection                           │
│  → CSRF protection                          │
└──────────────┬──────────────────────────────┘
               ↓
┌─────────────────────────────────────────────┐
│  LAYER 4: Data Protection                   │
│  → Password hashing (bcrypt)                │
│  → Sensitive data encryption                │
│  → Secure storage                           │
└──────────────┬──────────────────────────────┘
               ↓
┌─────────────────────────────────────────────┐
│  LAYER 5: Monitoring & Logging              │
│  → Activity logging                         │
│  → Security audit trails                    │
│  → Anomaly detection                        │
└─────────────────────────────────────────────┘
```

---

## 🔐 Authentication & Authorization

### **1. User Authentication Flow**

```
┌─────────────────────────────────────────────┐
│  STEP 1: User Login                         │
│  → Enter email & password                   │
│  → Frontend validates format                │
└──────────────┬──────────────────────────────┘
               ↓
┌─────────────────────────────────────────────┐
│  STEP 2: Backend Validation                 │
│  → Check rate limit (max 5 attempts/15min)  │
│  → Check if account is locked               │
│  → Verify email exists                      │
│  → Compare password hash (bcrypt)           │
└──────────────┬──────────────────────────────┘
               ↓
┌─────────────────────────────────────────────┐
│  STEP 3: Generate Tokens                    │
│  → Create session ID                        │
│  → Generate access token (15 min)           │
│  → Generate refresh token (7 days)          │
│  → Store session in database                │
└──────────────┬──────────────────────────────┘
               ↓
┌─────────────────────────────────────────────┐
│  STEP 4: Return Tokens                      │
│  → Access token in response body            │
│  → Refresh token in HTTP-only cookie        │
│  → User info in response                    │
└──────────────┬──────────────────────────────┘
               ↓
┌─────────────────────────────────────────────┐
│  STEP 5: Subsequent Requests                │
│  → Include access token in Authorization    │
│  → Backend validates token on each request  │
│  → Auto-refresh if token near expiry        │
└─────────────────────────────────────────────┘
```

### **2. JWT Token Structure**

```typescript
// Access Token Payload
{
  userId: "uuid-here",
  email: "admin@bmdc.edu.ph",
  role: "Administrator",
  permissions: [
    "canViewTrainees",
    "canCreateTrainee",
    // ... all permissions
  ],
  sessionId: "session-id-here",
  iat: 1708315200,  // Issued at
  exp: 1708316100   // Expires at (15 minutes)
}

// Refresh Token Payload
{
  userId: "uuid-here",
  sessionId: "session-id-here",
  iat: 1708315200,
  exp: 1708920000   // Expires at (7 days)
}
```

### **3. Role-Based Access Control (RBAC)**

```typescript
// Administrator - Full Access
const administratorPermissions = [
  // Trainees: Full CRUD + Export
  'canViewTrainees',
  'canCreateTrainee',
  'canEditTrainee',
  'canDeleteTrainee',
  'canExportTrainees',
  
  // Inventory: Full CRUD + Export
  'canViewInventory',
  'canCreateInventory',
  'canEditInventory',
  'canDeleteInventory',
  'canExportInventory',
  
  // Lendings: Full operations
  'canViewLendings',
  'canCreateLending',
  'canReturnLending',
  'canCancelLending',
  'canExportLendings',
  
  // Programs: Full CRUD + Publish + Export
  'canViewPrograms',
  'canCreateProgram',
  'canEditProgram',
  'canDeleteProgram',
  'canPublishProgram',
  'canExportPrograms',
  
  // User Management: Full control
  'canViewUsers',
  'canCreateUser',
  'canEditUser',
  'canDeleteUser',
  'canManageRoles',
  
  // Anomalies: Full access
  'canViewAnomalies',
  'canResolveAnomalies',
  'canExportAnomalies',
  'canTriggerDetection',
  
  // Activity Logs: View + Export
  'canViewActivityLogs',
  'canExportActivityLogs',
  
  // Reports: Full access
  'canViewReports',
  'canGenerateReports',
  'canExportReports',
  
  // System Settings: Full control
  'canViewSettings',
  'canEditSettings',
  'canManageBackup',
];

// Staff - Limited Access
const staffPermissions = [
  // Trainees: View, Create, Edit (No Delete)
  'canViewTrainees',
  'canCreateTrainee',
  'canEditTrainee',
  'canExportTrainees',
  
  // Inventory: View, Create, Edit (No Delete)
  'canViewInventory',
  'canCreateInventory',
  'canEditInventory',
  'canExportInventory',
  
  // Lendings: View, Create, Return (No Cancel)
  'canViewLendings',
  'canCreateLending',
  'canReturnLending',
  'canExportLendings',
  
  // Programs: View only
  'canViewPrograms',
  'canExportPrograms',
  
  // Anomalies: View only
  'canViewAnomalies',
  
  // Activity Logs: NO ACCESS
  // Staff cannot access activity logs - Administrator only
  
  // Reports: View and Generate (No special access)
  'canViewReports',
  'canGenerateReports',
  'canExportReports',
];
```

### **4. Permission Checking**

```typescript
// Frontend - AuthContext
import { useAuth } from '@/contexts/AuthContext';

function TraineePage() {
  const { hasPermission } = useAuth();
  
  // Check single permission
  const canEdit = hasPermission('canEditTrainee');
  
  // Check multiple permissions (all required)
  const canManage = hasAllPermissions([
    'canEditTrainee',
    'canDeleteTrainee'
  ]);
  
  // Check multiple permissions (any required)
  const canAccess = hasAnyPermission([
    'canViewTrainees',
    'canEditTrainee'
  ]);
  
  return (
    <div>
      {canEdit && <Button>Edit</Button>}
      {hasPermission('canDeleteTrainee') && <Button>Delete</Button>}
    </div>
  );
}

// Backend - Middleware
function requirePermission(permission: Permission) {
  return (req, res, next) => {
    const user = req.user; // From auth middleware
    
    if (!hasPermission(user.role, permission)) {
      // Log unauthorized access attempt
      createSecurityAuditLog({
        timestamp: new Date(),
        eventType: 'permission_denied',
        userId: user.id,
        ipAddress: getClientIp(req),
        userAgent: getUserAgent(req),
        details: {
          permission,
          endpoint: req.path,
          method: req.method
        },
        severity: 'medium'
      });
      
      return res.status(403).json({
        error: 'Forbidden',
        message: 'You do not have permission to perform this action'
      });
    }
    
    next();
  };
}

// Usage
app.delete('/api/trainees/:id', 
  authenticateToken,
  requirePermission('canDeleteTrainee'),
  async (req, res) => {
    // Delete trainee logic
  }
);
```

---

## 🔑 Password Security

### **1. Password Requirements**

```typescript
Minimum Requirements:
✅ Length: 8-128 characters
✅ At least 1 uppercase letter (A-Z)
✅ At least 1 lowercase letter (a-z)
✅ At least 1 number (0-9)
✅ At least 1 special character (!@#$%^&*...)

Additional Checks:
❌ No common passwords (password123, admin123, etc.)
❌ No sequential characters (123, abc, etc.)
❌ No username in password
❌ No personal info (birthdate, name, etc.)

Strength Levels:
🔴 Weak: 0-3 points (rejected)
🟡 Medium: 4 points (minimum acceptable)
🟢 Strong: 5-6 points (good)
🟢 Very Strong: 7+ points (excellent)
```

### **2. Password Hashing**

```typescript
// Using bcrypt with 12 salt rounds
import { hashPassword, comparePassword } from '@/utils/security';

// When creating user
const hashedPassword = await hashPassword(plainPassword);
await db.insert('users', {
  email,
  password: hashedPassword, // NEVER store plain password!
  // ... other fields
});

// When logging in
const user = await db.query('SELECT * FROM users WHERE email = ?', [email]);
const isValid = await comparePassword(plainPassword, user.password);

if (!isValid) {
  return res.status(401).json({ error: 'Invalid credentials' });
}
```

### **3. Password Reset Flow**

```
┌─────────────────────────────────────────────┐
│  STEP 1: User Request Reset                 │
│  → Enter email address                      │
│  → Backend generates reset token            │
│  → Token stored in DB with expiry (1 hour)  │
│  → Email sent with reset link               │
└──────────────┬──────────────────────────────┘
               ↓
┌─────────────────────────────────────────────┐
│  STEP 2: User Clicks Link                   │
│  → Link contains token in URL               │
│  → Frontend validates token format          │
│  → Shows reset password form                │
└──────────────┬──────────────────────────────┘
               ↓
┌─────────────────────────────────────────────┐
│  STEP 3: User Enters New Password           │
│  → Validate password strength               │
│  → Submit to backend with token             │
└──────────────┬──────────────────────────────┘
               ↓
┌─────────────────────────────────────────────┐
│  STEP 4: Backend Validates                  │
│  → Check token exists and not expired       │
│  → Verify token hasn't been used            │
│  → Hash new password                        │
│  → Update user password                     │
│  → Invalidate token                         │
│  → Log password change                      │
└──────────────┬──────────────────────────────┘
               ↓
┌─────────────────────────────────────────────┐
│  STEP 5: Logout All Sessions                │
│  → Invalidate all existing sessions         │
│  → User must login with new password        │
│  → Send confirmation email                  │
└─────────────────────────────────────────────┘
```

### **4. Password Change (Logged In User)**

```typescript
// Backend endpoint
app.post('/api/auth/change-password', authenticateToken, async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const userId = req.user.id;
  
  // 1. Verify current password
  const user = await db.query('SELECT password FROM users WHERE id = ?', [userId]);
  const isValid = await comparePassword(currentPassword, user.password);
  
  if (!isValid) {
    return res.status(401).json({ error: 'Current password is incorrect' });
  }
  
  // 2. Validate new password strength
  const validation = validatePasswordStrength(newPassword);
  if (!validation.isValid) {
    return res.status(400).json({ 
      error: 'Weak password',
      details: validation.errors 
    });
  }
  
  // 3. Check if new password is same as current
  const isSame = await comparePassword(newPassword, user.password);
  if (isSame) {
    return res.status(400).json({ 
      error: 'New password must be different from current password' 
    });
  }
  
  // 4. Hash and update password
  const hashedPassword = await hashPassword(newPassword);
  await db.query('UPDATE users SET password = ?, updated_at = NOW() WHERE id = ?', 
    [hashedPassword, userId]);
  
  // 5. Invalidate all other sessions (keep current one)
  await db.query('DELETE FROM sessions WHERE user_id = ? AND id != ?', 
    [userId, req.sessionId]);
  
  // 6. Log password change
  await db.insert('activity_logs', {
    user_id: userId,
    action: 'password_changed',
    timestamp: new Date()
  });
  
  // 7. Send confirmation email
  await sendEmail(user.email, 'Password Changed', 
    'Your password was successfully changed.');
  
  res.json({ success: true, message: 'Password changed successfully' });
});
```

---

## 🎫 Session Management

### **1. Session Structure**

```typescript
interface Session {
  id: string;              // Unique session ID
  userId: string;          // User who owns this session
  createdAt: Date;         // When session was created
  lastActivity: Date;      // Last request timestamp
  expiresAt: Date;         // When session expires
  ipAddress: string;       // Client IP address
  userAgent: string;       // Client browser/device
  isActive: boolean;       // Session status
  refreshToken: string;    // Encrypted refresh token
}
```

### **2. Session Lifecycle**

```
CREATE SESSION (Login):
  → Generate unique session ID
  → Store in database with user info
  → Set expiration: 24 hours from now
  → Return access token + refresh token
  
USE SESSION (API Request):
  → Validate access token
  → Check session exists and is active
  → Update lastActivity timestamp
  → If token near expiry, refresh it
  
REFRESH SESSION:
  → Validate refresh token
  → Check session not expired
  → Generate new access token
  → Update session expiration
  → Return new access token
  
END SESSION (Logout):
  → Invalidate access token
  → Mark session as inactive
  → Clear client-side tokens
  → Log logout event
  
EXPIRED SESSION:
  → Automatic cleanup (cron job)
  → Delete sessions older than 7 days
  → Clear inactive sessions daily
```

### **3. Multiple Sessions (Multi-Device)**

```typescript
// User can have multiple active sessions
// (logged in on laptop, phone, tablet)

// View active sessions
app.get('/api/auth/sessions', authenticateToken, async (req, res) => {
  const sessions = await db.query(`
    SELECT id, created_at, last_activity, ip_address, user_agent
    FROM sessions
    WHERE user_id = ? AND is_active = true
    ORDER BY last_activity DESC
  `, [req.user.id]);
  
  res.json({ sessions });
});

// Logout from specific device
app.delete('/api/auth/sessions/:sessionId', authenticateToken, async (req, res) => {
  await db.query(`
    UPDATE sessions 
    SET is_active = false 
    WHERE id = ? AND user_id = ?
  `, [req.params.sessionId, req.user.id]);
  
  res.json({ success: true });
});

// Logout from all devices
app.delete('/api/auth/sessions', authenticateToken, async (req, res) => {
  await db.query(`
    UPDATE sessions 
    SET is_active = false 
    WHERE user_id = ?
  `, [req.user.id]);
  
  res.json({ success: true });
});
```

### **4. Session Timeout**

```typescript
Inactivity Timeout:
- If no activity for 2 hours → session expires
- Update lastActivity on every API request

Absolute Timeout:
- Maximum session duration: 7 days
- Even with activity, must re-login after 7 days

Token Refresh:
- Access token: 15 minutes
- If < 5 minutes remaining, auto-refresh
- Refresh token: 7 days
```

---

## 🛡️ Data Protection

### **1. Encryption at Rest**

```typescript
Sensitive Data Encryption:
✅ Passwords: bcrypt hashing (12 rounds)
✅ Tokens: AES-256 encryption
✅ API Keys: Encrypted in database
✅ Personal Info: Consider encryption for:
   - SSS numbers
   - TIN numbers
   - Bank account numbers

Database:
✅ Use PostgreSQL with encryption extensions
✅ Encrypt backups
✅ Secure connection strings (environment variables)
```

### **2. Encryption in Transit**

```typescript
HTTPS/TLS:
✅ Force HTTPS in production
✅ Use TLS 1.2 or higher
✅ Valid SSL certificate
✅ HSTS header (Strict-Transport-Security)

API Communication:
✅ All requests over HTTPS
✅ Validate SSL certificates
✅ No sensitive data in URLs
✅ Sensitive data in request body only
```

### **3. Sensitive Data Handling**

```typescript
// DO NOT log sensitive data!
import { maskSensitiveData } from '@/utils/security';

// Bad ❌
console.log('User login:', { email, password });

// Good ✅
console.log('User login:', maskSensitiveData({ email, password }));
// Output: { email: 'user@example.com', password: '***REDACTED***' }

// Fields to mask:
const sensitiveFields = [
  'password',
  'token',
  'accessToken',
  'refreshToken',
  'apiKey',
  'secret',
  'sssNumber',
  'tinNumber',
  'bankAccount'
];
```

---

## 🔒 API Security

### **1. Authentication Middleware**

```typescript
// Backend middleware to authenticate requests
import { verifyToken } from '@/utils/security';

function authenticateToken(req, res, next) {
  // 1. Extract token from header
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
  
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }
  
  // 2. Verify token
  const decoded = verifyToken(token, process.env.JWT_SECRET);
  
  if (!decoded) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
  
  // 3. Check session exists and is active
  const session = await db.query(
    'SELECT * FROM sessions WHERE id = ? AND is_active = true',
    [decoded.sessionId]
  );
  
  if (!session) {
    return res.status(401).json({ error: 'Session expired or invalid' });
  }
  
  // 4. Check session not expired
  if (isSessionExpired(session)) {
    await db.query('UPDATE sessions SET is_active = false WHERE id = ?', 
      [session.id]);
    return res.status(401).json({ error: 'Session expired' });
  }
  
  // 5. Update last activity
  await db.query('UPDATE sessions SET last_activity = NOW() WHERE id = ?', 
    [session.id]);
  
  // 6. Attach user to request
  req.user = {
    id: decoded.userId,
    email: decoded.email,
    role: decoded.role,
    permissions: decoded.permissions
  };
  req.sessionId = decoded.sessionId;
  
  // 7. Check if token should be refreshed
  if (shouldRefreshToken(decoded)) {
    // Set header to indicate frontend should refresh
    res.setHeader('X-Token-Refresh-Required', 'true');
  }
  
  next();
}

// Usage
app.get('/api/trainees', authenticateToken, async (req, res) => {
  // req.user is available here
  const trainees = await getTrainees();
  res.json({ trainees });
});
```

### **2. CORS Configuration**

```typescript
// Backend CORS setup
import cors from 'cors';

const corsOptions = {
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true, // Allow cookies
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  exposedHeaders: ['X-Token-Refresh-Required'],
  maxAge: 86400, // 24 hours
};

app.use(cors(corsOptions));
```

### **3. CSRF Protection**

```typescript
// Generate CSRF token (when rendering form)
app.get('/api/auth/csrf-token', authenticateToken, (req, res) => {
  const token = generateCsrfToken();
  
  // Store in session
  req.session.csrfToken = token;
  
  res.json({ csrfToken: token });
});

// Verify CSRF token (on state-changing operations)
function verifyCsrf(req, res, next) {
  const token = req.headers['x-csrf-token'];
  const sessionToken = req.session.csrfToken;
  
  if (!verifyCsrfToken(token, sessionToken)) {
    return res.status(403).json({ error: 'Invalid CSRF token' });
  }
  
  next();
}

// Usage
app.post('/api/trainees', 
  authenticateToken, 
  verifyCsrf, 
  async (req, res) => {
    // Create trainee
  }
);
```

---

## 🧹 Input Sanitization

### **1. SQL Injection Prevention**

```typescript
// NEVER do this ❌
const query = `SELECT * FROM users WHERE email = '${email}'`;
await db.query(query);

// ALWAYS use parameterized queries ✅
const query = 'SELECT * FROM users WHERE email = ?';
await db.query(query, [email]);

// Or with named parameters
const query = 'SELECT * FROM users WHERE email = :email';
await db.query(query, { email });
```

### **2. XSS (Cross-Site Scripting) Prevention**

```typescript
// Sanitize user input
import { sanitizeInput, sanitizeHtml } from '@/utils/security';

// Plain text input
const name = sanitizeInput(req.body.name);
// Removes: <script>, javascript:, event handlers

// HTML content (if allowing rich text)
const description = sanitizeHtml(req.body.description);
// Allows: <b>, <i>, <u>, <p>, <br>, <ul>, <ol>, <li>
// Removes: <script>, <iframe>, event handlers

// Display in frontend
// React automatically escapes by default ✅
<div>{name}</div>  // Safe

// If using dangerouslySetInnerHTML (avoid if possible)
<div dangerouslySetInnerHTML={{ __html: sanitizeHtml(description) }} />
```

### **3. Command Injection Prevention**

```typescript
// If executing system commands (avoid if possible)

// NEVER do this ❌
const filename = req.body.filename;
exec(`cat ${filename}`);

// If absolutely necessary, validate strictly ✅
const filename = sanitizeFilename(req.body.filename);
const allowed = /^[a-zA-Z0-9_\-\.]+$/.test(filename);

if (!allowed) {
  return res.status(400).json({ error: 'Invalid filename' });
}

// Use safe alternatives
const fs = require('fs/promises');
const content = await fs.readFile(filename, 'utf-8');
```

---

## ⏱️ Rate Limiting

### **1. Login Rate Limiting**

```typescript
// Prevent brute force attacks
import { checkRateLimit, recordFailedLogin, isAccountLocked } from '@/utils/security';

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const ipAddress = getClientIp(req);
  
  // 1. Check IP rate limit (5 attempts per 15 minutes)
  const rateCheck = checkRateLimit(ipAddress, 'login');
  if (!rateCheck.allowed) {
    return res.status(429).json({
      error: 'Too many login attempts',
      message: `Please try again in ${Math.ceil(rateCheck.resetIn / 1000 / 60)} minutes`
    });
  }
  
  // 2. Check if account is locked (5 failed attempts = 15 min lockout)
  const lockCheck = isAccountLocked(email);
  if (lockCheck.isLocked) {
    return res.status(423).json({
      error: 'Account temporarily locked',
      message: `Too many failed attempts. Locked until ${lockCheck.lockedUntil.toLocaleTimeString()}`
    });
  }
  
  // 3. Verify credentials
  const user = await db.query('SELECT * FROM users WHERE email = ?', [email]);
  
  if (!user || !(await comparePassword(password, user.password))) {
    // Record failed attempt
    const failureInfo = recordFailedLogin(email);
    
    return res.status(401).json({
      error: 'Invalid credentials',
      attemptsRemaining: failureInfo.attemptsRemaining,
      ...(failureInfo.isLocked && { lockedUntil: failureInfo.lockedUntil })
    });
  }
  
  // 4. Successful login - clear failed attempts
  clearFailedLogins(email);
  
  // Continue with login...
});
```

### **2. API Rate Limiting**

```typescript
// General API rate limiting (100 requests per minute)
app.use('/api', (req, res, next) => {
  const identifier = req.user?.id || getClientIp(req);
  
  const rateCheck = checkRateLimit(identifier, 'api');
  
  // Set rate limit headers
  res.setHeader('X-RateLimit-Limit', '100');
  res.setHeader('X-RateLimit-Remaining', rateCheck.remaining.toString());
  res.setHeader('X-RateLimit-Reset', new Date(Date.now() + rateCheck.resetIn).toISOString());
  
  if (!rateCheck.allowed) {
    return res.status(429).json({
      error: 'Rate limit exceeded',
      message: 'Too many requests. Please slow down.',
      retryAfter: Math.ceil(rateCheck.resetIn / 1000)
    });
  }
  
  next();
});
```

---

## 📁 File Upload Security

### **1. File Validation**

```typescript
import { validateFileUpload, sanitizeFilename } from '@/utils/security';

app.post('/api/upload', authenticateToken, async (req, res) => {
  const file = req.files.file;
  
  // 1. Validate file type and size
  const validation = validateFileUpload(file, 'image');
  
  if (!validation.isValid) {
    return res.status(400).json({ error: validation.error });
  }
  
  // 2. Sanitize filename
  const safeFilename = sanitizeFilename(file.name);
  
  // 3. Generate unique filename (prevent overwrite)
  const uniqueFilename = `${Date.now()}-${safeFilename}`;
  
  // 4. Store in secure location (outside web root if possible)
  const uploadPath = `/secure/uploads/${req.user.id}/${uniqueFilename}`;
  
  await file.mv(uploadPath);
  
  // 5. Scan for viruses (if available)
  // await scanForVirus(uploadPath);
  
  // 6. Log upload
  await db.insert('activity_logs', {
    user_id: req.user.id,
    action: 'file_uploaded',
    details: { filename: safeFilename, size: file.size }
  });
  
  res.json({ 
    success: true, 
    filename: uniqueFilename 
  });
});
```

### **2. File Serving**

```typescript
// Serve uploaded files securely
app.get('/api/files/:filename', authenticateToken, async (req, res) => {
  const { filename } = req.params;
  
  // 1. Validate filename
  if (!/^[a-zA-Z0-9_\-\.]+$/.test(filename)) {
    return res.status(400).json({ error: 'Invalid filename' });
  }
  
  // 2. Check file exists
  const filePath = `/secure/uploads/${req.user.id}/${filename}`;
  
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: 'File not found' });
  }
  
  // 3. Check user has permission to access file
  // (implement your authorization logic)
  
  // 4. Set appropriate headers
  res.setHeader('Content-Type', mime.lookup(filename));
  res.setHeader('Content-Disposition', `inline; filename="${filename}"`);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  
  // 5. Stream file
  const fileStream = fs.createReadStream(filePath);
  fileStream.pipe(res);
});
```

---

## 🔐 Security Headers

```typescript
// Apply security headers to all responses
import { getSecurityHeaders } from '@/utils/security';

app.use((req, res, next) => {
  const headers = getSecurityHeaders();
  
  Object.entries(headers).forEach(([key, value]) => {
    res.setHeader(key, value);
  });
  
  next();
});

// Headers applied:
{
  // Prevent MIME type sniffing
  'X-Content-Type-Options': 'nosniff',
  
  // Prevent clickjacking
  'X-Frame-Options': 'DENY',
  
  // XSS Protection (legacy browsers)
  'X-XSS-Protection': '1; mode=block',
  
  // Control referrer info
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  
  // Content Security Policy
  'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline'...",
  
  // Permissions Policy
  'Permissions-Policy': 'geolocation=(), microphone=(), camera=()',
  
  // HSTS (HTTPS only - for production)
  // 'Strict-Transport-Security': 'max-age=31536000; includeSubDomains'
}
```

---

## 📝 Audit Logging

### **1. Activity Logging**

```typescript
// Log all important actions
import { createSecurityAuditLog } from '@/utils/security';

// Login attempt
createSecurityAuditLog({
  timestamp: new Date(),
  eventType: 'login',
  userId: user.id,
  ipAddress: getClientIp(req),
  userAgent: getUserAgent(req),
  details: { success: true },
  severity: 'low'
});

// Failed login
createSecurityAuditLog({
  timestamp: new Date(),
  eventType: 'failed_login',
  ipAddress: getClientIp(req),
  userAgent: getUserAgent(req),
  details: { email, reason: 'Invalid password' },
  severity: 'medium'
});

// Permission denied
createSecurityAuditLog({
  timestamp: new Date(),
  eventType: 'permission_denied',
  userId: req.user.id,
  ipAddress: getClientIp(req),
  userAgent: getUserAgent(req),
  details: { 
    permission: 'canDeleteTrainee',
    endpoint: '/api/trainees/123',
    method: 'DELETE'
  },
  severity: 'medium'
});

// Data modification
createSecurityAuditLog({
  timestamp: new Date(),
  eventType: 'data_modification',
  userId: req.user.id,
  ipAddress: getClientIp(req),
  userAgent: getUserAgent(req),
  details: {
    entity: 'trainee',
    entityId: '123',
    action: 'delete',
    changes: { status: 'active' -> 'deleted' }
  },
  severity: 'high'
});

// Suspicious activity
createSecurityAuditLog({
  timestamp: new Date(),
  eventType: 'suspicious_activity',
  userId: req.user.id,
  ipAddress: getClientIp(req),
  userAgent: getUserAgent(req),
  details: {
    activity: 'bulk_delete',
    count: 52,
    timeframe: '30 minutes'
  },
  severity: 'critical'
});
```

### **2. Audit Log Storage**

```sql
-- Security audit logs table
CREATE TABLE security_audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  timestamp TIMESTAMP NOT NULL,
  event_type VARCHAR(50) NOT NULL,
  user_id UUID REFERENCES users(id),
  ip_address VARCHAR(45) NOT NULL,
  user_agent TEXT,
  details JSONB,
  severity VARCHAR(20) NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for fast querying
CREATE INDEX idx_audit_user_id ON security_audit_logs(user_id);
CREATE INDEX idx_audit_timestamp ON security_audit_logs(timestamp);
CREATE INDEX idx_audit_event_type ON security_audit_logs(event_type);
CREATE INDEX idx_audit_severity ON security_audit_logs(severity);
```

---

## 🛡️ Common Vulnerabilities Protection

### **OWASP Top 10 Protection**

```
✅ A01:2021 – Broken Access Control
   → Role-based access control implemented
   → Permission checking on every endpoint
   → Session validation
   
✅ A02:2021 – Cryptographic Failures
   → Passwords hashed with bcrypt (12 rounds)
   → Sensitive data encrypted
   → HTTPS/TLS for transmission
   
✅ A03:2021 – Injection
   → Parameterized SQL queries
   → Input sanitization
   → No eval() or exec()
   
✅ A04:2021 – Insecure Design
   → Security considered in architecture
   → Least privilege principle
   → Defense in depth
   
✅ A05:2021 – Security Misconfiguration
   → Security headers applied
   → Default passwords changed
   → Error messages don't leak info
   
✅ A06:2021 – Vulnerable Components
   → Dependencies regularly updated
   → Security patches applied
   → No known vulnerabilities
   
✅ A07:2021 – Authentication Failures
   → Strong password requirements
   → Rate limiting on login
   → Account lockout after failed attempts
   → Multi-factor authentication (recommended)
   
✅ A08:2021 – Software and Data Integrity
   → File upload validation
   → Checksum verification
   → Audit logging
   
✅ A09:2021 – Security Logging Failures
   → Comprehensive audit logging
   → Failed login attempts logged
   → Suspicious activity detection
   
✅ A10:2021 – Server-Side Request Forgery
   → URL validation
   → Whitelist external requests
   → No user-controlled URLs
```

---

## ✅ Security Checklist

### **Pre-Launch Security Audit**

```
Authentication & Authorization:
[ ] JWT tokens properly implemented
[ ] Refresh token rotation working
[ ] Session management secure
[ ] Permission checks on all endpoints
[ ] Role-based access control enforced

Password Security:
[ ] Strong password requirements
[ ] Passwords hashed with bcrypt
[ ] Password reset flow secure
[ ] Account lockout after failed attempts
[ ] No plain text passwords anywhere

Data Protection:
[ ] HTTPS/TLS enforced
[ ] Sensitive data encrypted
[ ] Database credentials secure
[ ] Environment variables used
[ ] No secrets in code

Input Validation:
[ ] All inputs validated
[ ] SQL injection protected
[ ] XSS protection applied
[ ] CSRF protection implemented
[ ] File upload validated

API Security:
[ ] Rate limiting implemented
[ ] CORS properly configured
[ ] Security headers applied
[ ] Error messages don't leak info
[ ] API documentation secured

Logging & Monitoring:
[ ] Security events logged
[ ] Failed logins tracked
[ ] Suspicious activity detected
[ ] Logs regularly reviewed
[ ] Anomaly detection active

Infrastructure:
[ ] Firewall configured
[ ] DDoS protection enabled
[ ] Backups encrypted
[ ] Database access restricted
[ ] Production secrets rotated

Code Security:
[ ] Dependencies updated
[ ] No known vulnerabilities
[ ] Code review completed
[ ] Security testing done
[ ] Penetration testing (optional)
```

---

## 🚀 Implementation Guide

### **1. Frontend Setup**

```typescript
// /contexts/AuthContext.tsx
import { createContext, useContext, useState, useEffect } from 'react';
import { verifyToken, hasPermission as checkPermission } from '@/utils/security';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    // Check for existing session on mount
    const token = localStorage.getItem('accessToken');
    if (token) {
      // Verify token and load user
      fetchUser(token);
    } else {
      setLoading(false);
    }
  }, []);
  
  const login = async (email, password) => {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message);
    }
    
    const data = await response.json();
    
    // Store tokens
    localStorage.setItem('accessToken', data.accessToken);
    // Refresh token stored in HTTP-only cookie by backend
    
    setUser(data.user);
    return data;
  };
  
  const logout = async () => {
    await fetch('/api/auth/logout', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
      }
    });
    
    localStorage.removeItem('accessToken');
    setUser(null);
  };
  
  const hasPermission = (permission) => {
    if (!user) return false;
    return checkPermission(user.role, permission);
  };
  
  return (
    <AuthContext.Provider value={{ user, login, logout, hasPermission, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
```

### **2. Backend Setup**

```javascript
// server.js
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

const app = express();

// 1. Security middleware
app.use(helmet()); // Security headers
app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true
}));

// 2. Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
});
app.use('/api', limiter);

// 3. Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 4. Custom security headers
app.use((req, res, next) => {
  const headers = getSecurityHeaders();
  Object.entries(headers).forEach(([key, value]) => {
    res.setHeader(key, value);
  });
  next();
});

// 5. Routes
app.use('/api/auth', authRoutes);
app.use('/api/trainees', authenticateToken, traineeRoutes);
app.use('/api/inventory', authenticateToken, inventoryRoutes);
// ... more routes

// 6. Error handling
app.use((err, req, res, next) => {
  console.error(maskSensitiveData(err));
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(3001, () => {
  console.log('Server running on port 3001');
});
```

---

## 📚 Additional Resources

- **Security Utils:** `/utils/security.ts`
- **Validation Utils:** `/utils/validation.ts`
- **Auth Context:** `/contexts/AuthContext.tsx`
- **API Documentation:** `/docs/api/API_INTEGRATION_GUIDE.md`

---

**Security is not a one-time implementation. It requires:**
- ✅ Regular security audits
- ✅ Dependency updates
- ✅ Monitoring and logging review
- ✅ Penetration testing
- ✅ Security training for developers
- ✅ Incident response plan

---

*Created: February 2025*  
*For: Bongabong Manpower Development Center (BMDC)*  
*Status: Ready for Implementation* 🔒✅