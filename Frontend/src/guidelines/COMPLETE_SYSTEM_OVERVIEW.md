# BMDC Complete System Overview
## Full Stack Production System Documentation

**Version:** 3.1 (Production - Full Backend Implementation)  
**Last Updated:** February 2026  
**System Status:** ✅ **Fully Operational**

---

## 📋 Executive Summary

The **Bongabong Manpower Development Center (BMDC)** system is a comprehensive, enterprise-grade full-stack web application for managing trainees, equipment inventory, training programs, instructors, attendance tracking, and borrowing operations. Built with React 18, Next.js 16, and Supabase PostgreSQL, the system features a complete backend API, four distinct user roles, QR code-based attendance tracking, and a self-service trainee portal.

**Key Highlights:**
- ✅ Complete backend implementation with Supabase PostgreSQL (13 tables)
- ✅ 30+ RESTful API endpoints with JWT authentication
- ✅ Four user roles with granular permissions
- ✅ Trainee self-service portal with achievements and attendance tracking
- ✅ Real-time QR code scanning (jsQR) for attendance and item lending (dual-mode)
- ✅ Non-attendance dates system (admin-controlled weekend/holiday exclusions)
- ✅ Instructor name field on programs (plain-text, in addition to instructor management)
- ✅ Instructor management and program session scheduling
- ✅ Progressive Web App (PWA) with offline capabilities
- ✅ Comprehensive audit logging system
- ✅ Real-time data synchronization
- ✅ 20,000+ lines of production code

---

## 🎯 System Purpose & Core Modules

### **Primary Functions**
1. **Trainee Management** - Complete CRUD operations for trainee records, education history, and achievements
2. **Trainee Portal** - Self-service dashboard with attendance stats, enrolled programs, profile editing, and QR code display
3. **Program Management** - Create and manage training programs with duration, capacity, schedules, and auto-status updates
4. **Instructor Management** - Complete instructor profiles with specializations, program assignments (many-to-many relationship)
5. **Session Scheduling** - Program timeline with sessions (date, time, location, type) for structured program delivery
6. **Attendance System** - QR code-based attendance tracking with late detection, bulk operations, and comprehensive statistics
7. **Equipment Management** (formerly Items) - Inventory tracking with quantities, QR codes, conditions, and photo uploads
8. **Borrowing System** (formerly Lendings) - Equipment checkout/return with real-time availability updates and overdue tracking
9. **Activity Logging** - Full audit trail with 10,000-record history, advanced filtering, and CSV/JSON export
10. **Anomaly Detection** - Data quality monitoring with automated flagging and resolution workflows
11. **Content Management** - Dynamic website CMS with hero sections, features, stats, and custom styling
12. **Reports & Analytics** - Comprehensive dashboards with PDF export capabilities
13. **User Management** - Four-role system with granular permission control
14. **PWA Features** - Offline mode, installable app, QR scanning, and responsive design

---

## 🏗️ System Architecture (Production)

### **Full Stack Implementation**

```
┌─────────────────────────────────────────────────────────┐
│                  FRONTEND (Port 3000)                    │
│  React 18.3.1 + TypeScript + Vite 6.0.11                 │
│  ┌──────────────────────────────────────────────────┐   │
│  │  Pages (21 routes)                               │   │
│  │  - Landing, Login, Dashboard                     │   │
│  │  - Trainees, TraineeForm, TraineeDashboard       │   │
│  │  - TraineeProfile (with edit capability)         │   │
│  │  - Items→Equipments, ItemsForm                   │   │
│  │  - Lendings→Borrowing, LendingForm               │   │
│  │  - Programs, ProgramForm                         │   │
│  │  - Reports, Scan, ActivityLogs                   │   │
│  │  - CMSSettings, AccountManagement               │   │
│  │  - Settings, DataQuality, Offline, NotFound     │   │
│  └──────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────┐   │
│  │  Components (35+)                                │   │
│  │  - DashboardLayout (role-based navigation)       │   │
│  │  - Modals (Add/Edit/Details/QRCode)              │   │
│  │  - Forms (Multi-step wizards)                    │   │
│  │  - UI (shadcn/ui: buttons, tables, cards, etc.) │   │
│  └──────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────┐   │
│  │  Context & State                                 │   │
│  │  - AuthContext (JWT authentication)              │   │
│  │  - ThemeContext (light/dark mode)                │   │
│  └──────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────┐   │
│  │  Frontend Services (14 API wrappers)             │   │
│  │  - traineeService, itemService                   │   │
│  │  - lendingService, programService                │   │
│  │  - instructorService, sessionService             │   │
│  │  - attendanceService, authService                │   │
│  │  - reportService, analyticsService               │   │
│  │  - cmsService, activityLogService                │   │
│  │  - anomalyService, fileUploadService             │   │
│  └──────────────────────────────────────────────────┘   │
└───────────────────────┬─────────────────────────────────┘
                        │ HTTP/REST + JWT
                        ↓
┌─────────────────────────────────────────────────────────┐
│                  BACKEND (Port 3001)                     │
│  Next.js 16.1.6 App Router + Turbopack                   │
│  ┌──────────────────────────────────────────────────┐   │
│  │  API Routes (30+ endpoints)                      │   │
│  │  /api/auth                                       │   │
│  │  ├── POST /login                                 │   │
│  │  └── POST /logout                                │   │
│  │  /api/trainees                                   │   │
│  │  ├── GET, POST /                                 │   │
│  │  ├── GET, PUT, DELETE /:id                       │   │
│  │  ├── GET /stats                                  │   │
│  │  └── POST /search                                │   │
│  │  /api/programs - (same pattern)                  │   │
│  │  /api/items - (same pattern)                     │   │
│  │  /api/lendings - (same pattern)                  │   │
│  │  /api/instructors - (same pattern)               │   │
│  │  /api/sessions - (same pattern)                  │   │
│  │  /api/attendance                                 │   │
│  │  ├── GET / (with filters)                        │   │
│  │  ├── POST /scan (QR code)                        │   │
│  │  ├── POST /mark                                  │   │
│  │  ├── POST /bulk-absent                           │   │
│  │  └── GET /stats                                  │   │
│  │  /api/anomalies - Detection & resolution         │   │
│  │  /api/activity-logs - Audit trail                │   │
│  │  /api/reports - Analytics                        │   │
│  │  /api/users - User management                    │   │
│  │  /api/upload - File uploads                      │   │
│  └──────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────┐   │
│  │  Middleware                                      │   │
│  │  - auth.ts (JWT verification)                    │   │
│  │  - errorHandler.ts (centralized errors)          │   │
│  └──────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────┐   │
│  │  Business Logic Services (9 services)            │   │
│  │  - traineeService - CRUD + search                │   │
│  │  - itemService - Inventory + availability        │   │
│  │  - lendingService - Checkout/return logic        │   │
│  │  - programService - Programs + status updates    │   │
│  │  - instructorService - Instructor CRUD           │   │
│  │  - sessionService - Session scheduling           │   │
│  │  - attendanceService - Attendance + QR scan      │   │
│  │  - anomalyService - Data quality checks          │   │
│  │  - activityLogService - Audit logging            │   │
│  └──────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────┐   │
│  │  Database Layer (lib/)                           │   │
│  │  - supabase.ts - Supabase client                 │   │
│  │  - supabase-admin.ts - Admin client              │   │
│  │  - db.ts - Database utilities                    │   │
│  │  - auth.ts - JWT utilities                       │   │
│  └──────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────┐   │
│  │  Utilities                                       │   │
│  │  - validators.ts (Zod schemas)                   │   │
│  │  - responses.ts (standardized API responses)     │   │
│  │  - logger.ts (console logging)                   │   │
│  └──────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────┐   │
│  │  File Storage                                    │   │
│  │  Backend/public/uploads/                         │   │
│  │  ├── images/ (equipment, profiles, programs)     │   │
│  │  ├── qrcodes/ (trainee & item QR codes)          │   │
│  │  └── documents/ (reports, certificates)          │   │
│  └──────────────────────────────────────────────────┘   │
└───────────────────────┬─────────────────────────────────┘
                        │ PostgreSQL Protocol
                        ↓
┌─────────────────────────────────────────────────────────┐
│                  DATABASE (Supabase)                     │
│  PostgreSQL 15.x                                         │
│  ┌──────────────────────────────────────────────────┐   │
│  │  13 Tables                                       │   │
│  │  ├── users (4 roles)                             │   │
│  │  ├── trainees                                    │   │
│  │  ├── items                                       │   │
│  │  ├── programs                                    │   │
│  │  ├── lendings                                    │   │
│  │  ├── instructors                                 │   │
│  │  ├── program_instructors (many-to-many)          │   │
│  │  ├── program_sessions (timeline)                 │   │
│  │  ├── attendance (QR tracking)                    │   │
│  │  ├── trainee_accounts (user linkage)             │   │
│  │  ├── anomalies                                   │   │
│  │  ├── activity_logs                               │   │
│  │  └── cms_settings                                │   │
│  └──────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────┐   │
│  │  Features                                        │   │
│  │  - ACID transactions                             │   │
│  │  - Foreign key constraints                       │   │
│  │  - Check constraints (validation)                │   │
│  │  - Triggers (updated_at timestamps)              │   │
│  │  - Indexes (performance)                         │   │
│  │  - pgcrypto (password hashing)                   │   │
│  └──────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

---

## 💻 Technology Stack

### **Frontend (React + Vite)**
| Technology | Version | Purpose |
|------------|---------|----------|
| React | 18.3.1 | UI library |
| TypeScript | 5.6.3 | Type safety |
| Vite | 6.0.11 | Build tool (fast HMR) |
| React Router | 7.1.3 | Client-side routing |
| Tailwind CSS | 4.0.15 | Utility-first styling |
| shadcn/ui | Latest | Component library |
| Axios | 1.7.10 | HTTP client |
| Lucide React | 0.469.0 | Icon library (500+ icons) |
| Recharts | 2.15.1 | Chart library |
| date-fns | 4.1.0 | Date utilities |
| jsQR | 1.4.0 | QR code scanning (canvas-based, real-time) |
| Sonner | 1.7.4 | Toast notifications |
| jsPDF | 2.5.2 | PDF generation |

### **Backend (Next.js + Supabase)**
| Technology | Version | Purpose |
|------------|---------|----------|
| Next.js | 16.1.6 | React framework (App Router) |
| Turbopack | Built-in | Fast bundler |
| TypeScript | 5.0+ | Type safety |
| Supabase | 2.48.5 | PostgreSQL client |
| bcryptjs | 2.4.3 | Password hashing |
| jsonwebtoken | 9.0.2 | JWT authentication |
| Zod | 3.24.1 | Runtime validation |

### **Database**
| Technology | Version | Purpose |
|------------|---------|----------|
| PostgreSQL | 15.x | Relational database |
| Supabase | Cloud | BaaS platform |
| pgcrypto | Built-in | Encryption functions |

---

## 📊 Data Model

### **1. Trainees**

```typescript
interface Trainee {
  id: string;                    // UUID
  
  // Personal Information
  firstName: string;
  lastName: string;
  middleName?: string;
  sex: 'male' | 'female';
  birthdate: string;
  birthplace: string;
  civilStatus?: string;
  age?: number;                  // Auto-calculated
  
  // Contact
  contactNumber: string;
  email?: string;
  
  // Address
  province: string;
  municipality: string;
  barangay: string;
  street?: string;
  fullAddress?: string;          // Auto-generated
  
  // Education
  educationalAttainment: string;
  course?: string;
  yearGraduated?: number;
  
  // Classification
  classification: string;        // OSY, Student, etc.
  disability?: string;
  employmentStatus?: string;
  
  // Training History (1-to-Many)
  trainings: Training[];
  
  // Media
  photo?: string;
  
  // Metadata
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
}
```

**Relationships:**
- One trainee → Many trainings
- Trainings reference programs

**Key Features:**
- Full-text search on names
- Auto-calculated age from birthdate
- Auto-generated full address
- Photo upload support
- Soft validation (frontend only in Phase 1)

---

### **2. Programs**

```typescript
interface Program {
  id: string;                    // UUID
  
  // Program Details
  name: string;
  category: string;
  description?: string;
  
  // Duration
  duration: string;              // e.g., "3 months"
  durationDays?: number;
  
  // Schedule
  startDate: string;
  endDate: string;
  schedule?: string;
  
  // Capacity
  slots: number;
  enrolled: number;
  
  // Status (Auto-updated)
  status: 'upcoming' | 'ongoing' | 'completed';
  autoUpdateStatus: boolean;
  
  // Additional
  instructor?: string;
  requirements?: string;
  imageUrl?: string;
  
  // Metadata
  createdAt: string;
  updatedAt: string;
}
```

**Auto-Update Logic:**
```javascript
if (currentDate < startDate) → status = 'upcoming'
if (currentDate >= startDate && currentDate <= endDate) → status = 'ongoing'
if (currentDate > endDate) → status = 'completed'
```

**Runs every 60 seconds** via `setInterval` in Phase 1, database trigger in Phase 2.

---

### **3. Items (Inventory)**

```typescript
interface Item {
  id: number;                    // Serial number
  
  // Item Details
  name: string;
  category: string;
  description?: string;
  
  // Quantity
  quantity: number;              // Total owned
  available: number;             // Available to lend
  
  // Location
  location: string;
  serialNumber?: string;
  
  // Condition
  condition?: 'excellent' | 'good' | 'fair' | 'poor';
  purchaseDate?: string;
  purchasePrice?: number;
  
  // Media
  photoUrl?: string;
  
  // Metadata
  createdAt: string;
  updatedAt: string;
}
```

**Business Rules:**
- `available` ≤ `quantity` always
- Cannot lend if `available` = 0
- Lending decrements `available`
- Return increments `available`

---

### **4. Lendings**

```typescript
interface Lending {
  id: string;                    // UUID
  
  // Parties
  traineeId: string;             // FK → Trainee
  itemId: number;                // FK → Item
  
  // Denormalized for reporting
  traineeName: string;
  itemName: string;
  
  // Dates
  dateBorrowed: string;
  dueDate: string;
  dateReturned?: string;
  
  // Status (Auto-updated)
  status: 'active' | 'returned' | 'overdue';
  
  // Additional
  purpose?: string;
  notes?: string;
  
  // Metadata
  createdAt: string;
  updatedAt: string;
}
```

**Auto-Update Logic:**
```javascript
if (status === 'active' && dueDate < currentDate) → status = 'overdue'
```

**Cascade Operations:**
- Create → Decrements `item.available`
- Return → Increments `item.available`
- Delete → Restores `item.available`

---

### **5. Activity Logs**

```typescript
interface ActivityLog {
  id: string;                    // UUID
  timestamp: string;             // ISO timestamp
  
  // Action Details
  action: 'create' | 'update' | 'delete' | 'view' | 'search' | 
          'filter' | 'export' | 'login' | 'logout' | 'scan' | 'upload';
  module: 'trainees' | 'items' | 'programs' | 'lendings' | 
          'auth' | 'cms' | 'reports' | 'settings' | 'account' | 'dashboard';
  
  // User Context
  userId: string;
  userName: string;
  userRole: string;
  
  // Description
  details: string;               // Human-readable
  
  // Metadata
  metadata?: {
    traineeId?: string;
    itemId?: number;
    programId?: string;
    lendingId?: string;
    changes?: any;               // What changed
    searchQuery?: string;
    filterCriteria?: any;
    userAgent?: string;
    success?: boolean;
    errorMessage?: string;
  };
}
```

**Storage:**
- Maximum 10,000 logs (auto-cleanup)
- Handles QuotaExceededError gracefully
- Export to CSV/JSON
- Filter by action, module, user, date

---

### **6. Users**

```typescript
interface User {
  id: string;                    // UUID
  username: string;              // Unique
  name: string;
  email: string;
  password: string;              // Hashed in Phase 2
  role: 'admin' | 'staff-trainees' | 'staff-inventory';
  avatar?: string;
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string;
}
```

**Roles & Permissions:**

| Permission         | Admin | Staff-Trainees | Staff-Inventory |  Trainee |
|--------------------|-------|----------------|-----------------|-----------|
| Manage Trainees    | ✅    | ✅             | ❌              | ❌      |
| Manage Equipments  | ✅    | ❌             | ✅              | ❌      |
| Manage Borrowing   | ✅    | ✅             | ✅              | ❌      |
| Manage Programs    | ✅    | ✅             | ❌              | ❌      |
| Manage Instructors | ✅    | ✅             | ❌              | ❌      |
| Manage Attendance  | ✅    | ✅             | ❌              | ❌      |
| View Reports       | ✅    | ✅             | ✅              | ❌      |
| View Own Profile   | ✅    | ✅             | ✅              | ✅      |
| Edit Own Profile   | ✅    | ✅             | ✅              | ✅      |
| View Own Attendance| ❌    | ❌             | ❌              | ✅      |
| Manage CMS         | ✅    | ❌             | ❌              | ❌      |
| Manage Accounts    | ✅    | ❌             | ❌              | ❌      |
| Manage Settings    | ✅    | ❌             | ❌              | ❌      |
| Delete Records     | ✅    | ❌             | ❌              | ❌      |
| Scan QR Code       | ✅    | ✅             | ✅              | ❌      |

---

### **7. CMS Content**

```typescript
interface CMSContent {
  // Hero Section
  heroTitle: string;
  heroDescription: string;
  heroImage?: string;
  
  // About Section
  aboutTitle: string;
  aboutDescription: string;
  
  // Stats
  stats: Array<{
    label: string;
    value: string;
    icon: string;
  }>;
  
  // Features
  features: Array<{
    title: string;
    description: string;
    icon: string;
  }>;
  
  // Contact
  contactEmail?: string;
  contactPhone?: string;
  contactAddress?: string;
  
  // Footer
  companyName?: string;
  tagline?: string;
  facebookUrl?: string;
  
  // Appearance
  appearance?: {
    primaryColor?: string;
    secondaryColor?: string;
    logo?: string;
  };
  
  updatedAt: string;
  updatedBy: string;
}
```

---

### **8. Instructors**

```typescript
interface Instructor {
  id: string;                    // UUID
  name: string;
  email?: string;
  phone?: string;
  specialization?: string;       // Area of expertise
  bio?: string;                  // Short biography
  photo_path?: string;           // Profile photo
  status: 'active' | 'inactive';
  created_at: string;
  updated_at: string;
}
```

**Relationships:**
- Many-to-Many with Programs via `program_instructors` table
- An instructor can teach multiple programs
- A program can have multiple instructors

---

### **9. Program Sessions**

```typescript
interface ProgramSession {
  id: string;                    // UUID
  program_id: string;            // FK → Program
  title: string;                 // Session name
  session_date: string;          // Date (YYYY-MM-DD)
  start_time: string;            // Time (HH:MM)
  end_time: string;              // Time (HH:MM)
  location?: string;             // Venue
  session_type: 'lecture' | 'lab' | 'workshop' | 'exam' | 'seminar' | 'field_trip';
  description?: string;
  status: 'scheduled' | 'ongoing' | 'completed' | 'cancelled';
  created_at: string;
  updated_at: string;
}
```

**Features:**
- Defines the timeline/schedule for a program
- Used for attendance tracking
- Can filter by date (upcoming, today, past)

---

### **10. Attendance**

```typescript
interface Attendance {
  id: string;                    // UUID
  session_id: string;            // FK → ProgramSession
  trainee_id: string;            // FK → Trainee
  status: 'present' | 'absent' | 'late' | 'excused';
  check_in_time?: string;        // When trainee checked in
  check_out_time?: string;       // When trainee checked out
  scanned_by?: string;           // FK → User (who scanned the QR)
  notes?: string;
  created_at: string;
  updated_at: string;
  // Joined relations
  session?: ProgramSession;
  trainee?: Trainee;
}
```

**QR Code Attendance Logic:**
1. Staff/facilitator opens ScanPage and selects **Attendance** mode
2. Selects the active session from today's session list (fetched from `/api/sessions?today=true`)
3. Points camera at trainee's QR code — jsQR decodes the QR in real time using `requestAnimationFrame` + canvas
4. `POST /api/attendance?action=scan` is called with `{ session_id, qr_code }`
5. Backend validates trainee is enrolled and marks attendance as `present` or `late`
6. UI shows a 3-second green flash with trainee name and status, then automatically resumes scanning
7. Records `scanned_by` user and `check_in_time`

**QR Code Item Lending Logic:**
1. Staff/facilitator opens ScanPage in **Items** mode (default)
2. Points camera at item QR code — jsQR decodes `{ id, name, category }` JSON
3. `GET /api/items/:id` is called to fetch live availability data
4. Item card shows name, category, available quantity, location, and condition
5. Buttons navigate to `/lendings` for full borrow/return workflow

**Business Rules:**
- Can only mark attendance for scheduled or ongoing sessions
- Late = check-in time > session start_time + grace period (e.g., 15 minutes)
- Bulk mark absent = mark all non-attending trainees as absent at session end
- QR decode uses 2-second cooldown to prevent duplicate scans
- Non-attendance dates (weekends, holidays) are excluded from attendance statistics

---

### **11. Trainee Accounts**

```typescript
interface TraineeAccount {
  id: string;                    // UUID
  trainee_id: string;            // FK → Trainee
  user_id: string;               // FK → User
  qr_code: string;               // Unique QR code for attendance
  created_at: string;
  updated_at: string;
}
```

**Purpose:**
- Links a trainee record to a user login account
- Enables trainee portal access
- Stores unique QR code for attendance scanning

---

## 🔄 Data Flow Examples

### **Example 1: Creating a Trainee (Current - Phase 1)**

```
User Action: Fill form and click "Submit"
                    ↓
┌───────────────────────────────────────────────┐
│  TraineeFormPage (React Component)            │
│  1. Validate form data                        │
│  2. Generate UUID for trainee                 │
│  3. Create trainee object                     │
└───────────────┬───────────────────────────────┘
                ↓
┌───────────────────────────────────────────────┐
│  LocalStorage Operations                      │
│  1. Get existing trainees                     │
│  2. Push new trainee to array                 │
│  3. Save back to localStorage                 │
└───────────────┬───────────────────────────────┘
                ↓
┌───────────────────────────────────────────────┐
│  Activity Logger                              │
│  1. Log "create trainee" action               │
│  2. Store in bmdc-activity-logs               │
└───────────────┬───────────────────────────────┘
                ↓
┌───────────────────────────────────────────────┐
│  UI Update                                    │
│  1. Navigate to /trainees                     │
│  2. Show success toast                        │
│  3. List refreshes with new trainee           │
└───────────────────────────────────────────────┘
```

**Limitations:**
- ❌ No server-side validation
- ❌ No concurrent access control
- ❌ Risk of data loss (browser clear)
- ❌ Single user only
- ❌ No backup/recovery

---

### **Example 2: Creating a Trainee (Future - Phase 2)**

```
User Action: Fill form and click "Submit"
                    ↓
┌───────────────────────────────────────────────┐
│  TraineeFormPage (React Component)            │
│  1. Validate form data                        │
│  2. Call createTrainee mutation               │
└───────────────┬───────────────────────────────┘
                ↓
┌───────────────────────────────────────────────┐
│  React Query (useMutation)                    │
│  1. Optimistic UI update                      │
│  2. Call API function                         │
└───────────────┬───────────────────────────────┘
                ↓
┌───────────────────────────────────────────────┐
│  API Layer (src/api/trainees.ts)              │
│  1. Transform camelCase → snake_case          │
│  2. Call supabase.from('trainees').insert()   │
└───────────────┬───────────────────────────────┘
                ↓
┌───────────────────────────────────────────────┐
│  Supabase Backend                             │
│  ├─ PostgreSQL                                │
│  │  1. Validate data (constraints)            │
│  │  2. Generate UUID automatically            │
│  │  3. Set timestamps                         │
│  │  4. Insert into trainees table             │
│  ├─ Triggers                                  │
│  │  1. Execute update_updated_at trigger      │
│  │  2. Execute log_activity trigger           │
│  │  3. Insert into activity_logs table        │
│  ├─ Row-Level Security                        │
│  │  1. Check user role (admin/staff)          │
│  │  2. Allow if permitted                     │
│  └─ Return inserted trainee                   │
└───────────────┬───────────────────────────────┘
                ↓
┌───────────────────────────────────────────────┐
│  Real-time Broadcast                          │
│  1. Supabase sends WebSocket event            │
│  2. All connected clients receive update      │
└───────────────┬───────────────────────────────┘
                ↓
┌───────────────────────────────────────────────┐
│  API Layer Response                           │
│  1. Transform snake_case → camelCase          │
│  2. Return typed Trainee object               │
└───────────────┬───────────────────────────────┘
                ↓
┌───────────────────────────────────────────────┐
│  React Query (onSuccess)                      │
│  1. Invalidate ['trainees'] cache             │
│  2. Refetch trainee list                      │
│  3. Update UI automatically                   │
└───────────────┬───────────────────────────────┘
                ↓
┌───────────────────────────────────────────────┐
│  UI Update                                    │
│  1. Navigate to /trainees                     │
│  2. Show success toast                        │
│  3. List shows new trainee (from cache)       │
│  4. Other users see update in real-time       │
└───────────────────────────────────────────────┘
```

**Benefits:**
- ✅ Server-side validation
- ✅ Automatic ID generation
- ✅ Concurrent access control
- ✅ Automatic backups
- ✅ Multi-user support
- ✅ Real-time synchronization
- ✅ ACID transactions
- ✅ Type safety end-to-end

---

## 📁 Project Structure

```
bmdc-system/
├── public/
│   ├── manifest.json              # PWA manifest
│   └── sw.js                      # Service worker
├── src/
│   ├── api/                       # API layer (Phase 2)
│   │   ├── trainees.ts
│   │   ├── programs.ts
│   │   ├── items.ts
│   │   ├── lendings.ts
│   │   ├── instructors.ts         # Instructor API
│   │   ├── sessions.ts            # Program session API
│   │   ├── attendance.ts          # Attendance API
│   │   ├── auth.ts
│   │   └── activity-logs.ts
│   ├── components/
│   │   ├── ui/                    # shadcn/ui components
│   │   ├── DashboardLayout.tsx    # Main layout
│   │   ├── LoginModal.tsx         # Auth modal
│   │   ├── ProtectedRoute.tsx     # Route guard
│   │   └── ...modals, forms
│   ├── contexts/
│   │   ├── AuthContext.tsx        # Authentication state
│   │   └── ThemeContext.tsx       # Theme state
│   ├── hooks/                     # Custom React hooks (Phase 2)
│   │   ├── useTrainees.ts
│   │   ├── usePrograms.ts
│   │   ├── useItems.ts
│   │   ├── useLendings.ts
│   │   └── useRealtime.ts
│   ├── lib/                       # Third-party setup (Phase 2)
│   │   ├── supabase.ts            # Supabase client
│   │   ├── queryClient.ts         # React Query setup
│   │   └── database.types.ts      # Auto-generated types
│   ├── pages/
│   │   ├── NewLandingPage.tsx     # Public landing
│   │   ├── LoginPage.tsx          # Login page
│   │   ├── DashboardPage.tsx      # Main dashboard
│   │   ├── TraineesPage.tsx       # Trainee list
│   │   ├── TraineeFormPage.tsx    # Multi-step trainee form
│   │   ├── TraineeDashboardPage.tsx # Trainee portal dashboard
│   │   ├── TraineeProfilePage.tsx # Trainee profile with edit
│   │   ├── ItemsPage.tsx          # Inventory list
│   │   ├── ItemFormPage.tsx       # Multi-step item form
│   │   ├── LendingsPage.tsx       # Lending management
│   │   ├── ProgramsPage.tsx       # Program list
│   │   ├── ProgramFormPage.tsx    # Multi-step program form
│   │   ├── ActivityLogsPage.tsx   # Activity logs viewer
│   │   ├── ReportsPage.tsx        # Analytics & reports
│   │   ├── CMSSettingsPage.tsx    # CMS editor
│   │   ├── AccountManagementPage.tsx # User management
│   │   ├── SettingsPage.tsx       # System settings
│   │   ├── ScanPage.tsx           # Dual-mode QR scanner (items + attendance)
│   │   ├── OfflinePage.tsx        # Offline fallback
│   │   └── NotFoundPage.tsx       # 404 page
│   ├── styles/
│   │   └── globals.css            # Tailwind + custom styles
│   ├── types/
│   │   └── index.ts               # TypeScript interfaces
│   ├── utils/
│   │   ├── activityLogger.ts      # Activity logging system
│   │   ├── pdfGenerator.ts        # PDF export
│   │   ├── pwa.ts                 # PWA utilities
│   │   ├── roles.ts               # Role permissions
│   │   └── mockData.ts            # Demo data
│   ├── App.tsx                    # Root component
│   └── main.tsx                   # Entry point
├── guidelines/                    # Documentation
│   ├── Guidelines.md              # Original requirements
│   ├── ActivityLogging.md         # Logging documentation
│   ├── SupabaseImplementationGuide.md      # Part 1
│   ├── SupabaseImplementationGuide-Part2.md # Part 2
│   └── COMPLETE_SYSTEM_OVERVIEW.md         # This file
├── .env.local                     # Environment variables
├── .gitignore
├── package.json
├── tsconfig.json
├── tailwind.config.js
├── vite.config.ts
└── README.md
```

---

## 🔑 Key Features

### **1. Multi-Step Forms**

All data entry uses multi-step wizard forms:

- **TraineeFormPage**: 4 steps
  1. Personal Information
  2. Address & Contact
  3. Education & Classification
  4. Trainings & Photo

- **ItemFormPage**: 4 steps
  1. Basic Information
  2. Quantity & Location
  3. Purchase Details
  4. Photo Upload

- **ProgramFormPage**: 3 steps
  1. Program Details
  2. Schedule & Capacity
  3. Additional Information

**Features:**
- Visual progress indicator
- Step validation
- Navigation between steps
- Save draft (localStorage)
- Edit mode pre-population

---

### **2. Activity Logging**

Comprehensive audit trail:

- **What**: create, update, delete, view, search, filter, export, login, logout, scan, upload
- **Where**: trainees, items, programs, lendings, auth, cms, reports, settings, account, dashboard
- **Who**: User ID, name, role
- **When**: ISO timestamp
- **Details**: Human-readable description
- **Metadata**: Changes, search queries, filters, errors

**UI Features:**
- Advanced filtering
- Search across all fields
- Export to CSV/JSON
- Statistics dashboard
- Admin controls (clear logs)

---

### **3. Real-time Auto-Updates**

**Program Status:**
- Checks every 60 seconds
- upcoming → ongoing → completed
- Based on start/end dates

**Lending Status:**
- Checks every 60 seconds
- active → overdue
- Based on due date

**Implementation:**
```javascript
// Phase 1
setInterval(updateProgramStatuses, 60000);
setInterval(updateLendingStatuses, 60000);

// Phase 2
-- Database trigger executes on every query
-- + Daily cron job for cleanup
```

---

### **4. Role-Based Access Control**

Four user roles:

1. **Admin**
   - Full system access
   - Manage users and accounts
   - Manage CMS and website content
   - Delete records
   - View activity logs
   - Configure system settings

2. **Staff - Trainees**
   - Manage trainees
   - Manage programs and instructors
   - Mark attendance via QR code
   - View reports
   - View trainee profiles and achievements

3. **Staff - Inventory**
   - Manage equipment (items)
   - Manage borrowing (lendings)
   - Scan QR codes for checkout/return
   - View reports

4. **Trainee** (New)
   - View own profile and edit personal information
   - View enrolled programs and schedules
   - View achievement history
   - View program materials
   - Track attendance records
   - **Cannot** access admin functions
   - **Cannot** manage other users or system data

**Implementation:**
- Frontend: Context API checks permissions
- Backend: Middleware authentication and authorization
- Database: Role constraint validation

**Navigation Structure:**
- **Dashboard** - Overview and quick actions
- **Trainees** - Trainee management (Staff/Admin only)
- **Equipments** - Equipment/inventory management (renamed from Items)
- **Borrowing** - Lending management (renamed from Lendings)
- **Programs** - Training program management
- **Reports** - Analytics and reporting
- **Settings** (Dropdown Menu):
  - Activity Logs - System audit trail (Admin only)
  - Data Quality - Anomaly detection
  - Website Content - CMS management
  - Account - User account settings

---

### **5. File Upload Structure**

**Backend File Organization:**

```
Backend/public/uploads/
├── images/
│   ├── equipment/      # Equipment/Item photos
│   ├── profiles/       # User profile photos (staff, instructors, trainees)
│   ├── programs/       # Program/Course images
│   ├── instructors/    # Instructor profile photos
│   ├── cms/            # Website CMS images (logos, banners, hero images)
│   └── qrcodes/        # Generated QR codes for items, trainees, and attendance
├── documents/          # Document files (PDFs, reports, etc.)
│   ├── trainees/       # Trainee documents (certificates, achievements)
│   ├── programs/       # Program materials and schedules
│   ├── equipment/      # Equipment manuals and documentation
│   └── reports/        # System-generated reports
└── temp/               # Temporary files (auto-cleaned periodically)
```

**File Storage Strategy:**
- ✅ Files stored physically in backend `/public/uploads/` directory
- ✅ Only **relative file paths** stored in database
- ✅ Example: `/uploads/images/equipment/equipment_123_1708704000000.jpg`
- ✅ Files accessible via: `http://localhost:3001/uploads/{path}`
- ✅ `getFileUrl()` helper function prepends backend URL to paths

---

### **6. PWA Capabilities**

- ✅ **Installable**: Add to home screen
- ✅ **Offline Mode**: Service worker caching
- ✅ **QR Scanner**: Camera access for item and attendance scanning
- ✅ **Responsive**: Mobile, tablet, desktop
- ✅ **Push Notifications**: (Future feature)

---

## 🗄️ Database Migration Plan

### **Phase 1 → Phase 2 Transition**

**Timeline: 4 Weeks**

#### **Week 1: Supabase Setup**
- [ ] Create Supabase project
- [ ] Set up authentication
- [ ] Create database schema
- [ ] Configure storage buckets
- [ ] Set up Row-Level Security

#### **Week 2: API Layer**
- [ ] Create API functions
- [ ] Set up React Query
- [ ] Create custom hooks
- [ ] Test CRUD operations

#### **Week 3: Data Migration**
- [ ] Export data from localStorage
- [ ] Write migration script
- [ ] Import data to Supabase
- [ ] Verify data integrity
- [ ] Test all features

#### **Week 4: Testing & Deployment**
- [ ] Integration testing
- [ ] User acceptance testing
- [ ] Performance testing
- [ ] Deploy to production
- [ ] Monitor and fix issues

---

## 📚 Documentation

### **Available Guides**

1. **Guidelines.md**
   - Original requirements
   - Feature specifications
   - UI/UX guidelines

2. **ActivityLogging.md**
   - Activity logging system
   - Usage examples
   - Integration guide

3. **SupabaseImplementationGuide.md (Part 1)**
   - System architecture
   - Supabase setup
   - Database schema (1,000+ lines SQL)
   - API layer implementation

4. **SupabaseImplementationGuide-Part2.md**
   - React Query setup
   - Custom hooks
   - Real-time subscriptions
   - Frontend integration
   - Testing & deployment

5. **COMPLETE_SYSTEM_OVERVIEW.md** (This file)
   - Full system documentation
   - Data models
   - Architecture diagrams
   - Migration plan

---

## 🚀 Getting Started

### **Development Setup**

```bash
# Clone repository
git clone <repository-url>
cd bmdc-system

# Install dependencies
npm install

# Start development server
npm run dev

# Open browser
# http://localhost:5173
```

### **Default Login Credentials**

```
Admin:
Email: admin@bmdc.edu.ph
Password: admin123

Staff (Trainees):
Email: trainees@bmdc.edu.ph
Password: staff123

Staff (Inventory):
Email: inventory@bmdc.edu.ph
Password: staff123
```

### **First Steps**

1. Log in with admin credentials
2. Explore the dashboard
3. Try creating a trainee
4. Check activity logs
5. Test QR scanning (if camera available)
6. Try different user roles

---

## 🔧 Technology Stack

### **Frontend**
- **React 18** - UI library
- **TypeScript** - Type safety
- **Tailwind CSS v4** - Styling
- **React Router v7** - Routing
- **Lucide React** - Icons
- **Recharts** - Charts
- **Sonner** - Toast notifications
- **date-fns** - Date formatting

### **Backend (Phase 2)**
- **Supabase** - Backend platform
- **PostgreSQL** - Database
- **JWT** - Authentication
- **WebSockets** - Real-time
- **CDN** - File storage

### **State Management**
- **React Context API** (Phase 1)
- **React Query** (Phase 2)

### **Build Tools**
- **Vite** - Build tool
- **PostCSS** - CSS processing
- **ESLint** - Linting

---

## 📊 System Statistics

### **Code Metrics**
- **Total Files**: 70+
- **Total Lines of Code**: 20,000+
- **Components**: 35+
- **Pages**: 17+
- **Utility Functions**: 120+
- **Database Tables**: 13 (includes instructors, program_instructors, program_sessions, attendance, trainee_accounts)
- **Backend Services**: 9 (trainees, items, lendings, programs, instructors, sessions, attendance, anomaly, activity logs)
- **API Routes**: 30+ (Phase 2)
- **Frontend Services**: 9 (api, trainees, items, lendings, programs, instructors, sessions, attendance)

### **Feature Completion**
- ✅ Authentication (100%)
- ✅ Trainee Management (100%)
- ✅ Trainee Portal & Dashboard (100%)
- ✅ Equipment Management (100%) - formerly Items
- ✅ Borrowing Management (100%) - formerly Lendings
- ✅ Program Management (100%)
- ✅ Instructor Management (100%)
- ✅ Session Scheduling (100%)
- ✅ QR Code Attendance (100%)
- ✅ Activity Logging (100%)
- ✅ CMS (100%)
- ✅ Reports (100%)
- ✅ PWA Features (100%)
- ✅ Role-Based Navigation (100%)
- ⏳ Supabase Backend (50% - schema complete, APIs implemented)

---

## 🎯 Future Enhancements

### **Planned Features**
1. **SMS Notifications** - Overdue reminders
2. **Email Reports** - Automated reports
3. **Advanced Analytics** - Predictive insights
4. **Mobile App** - Native iOS/Android
5. **Biometric Auth** - Fingerprint/Face ID
6. **Barcode Scanning** - Alternative to QR
7. **Bulk Import** - CSV/Excel import
8. **API Integration** - Third-party systems
9. **Multi-language** - Tagalog/English
10. **Advanced Permissions** - Fine-grained control

### **Performance Optimizations**
1. **Code Splitting** - Lazy load routes
2. **Image Optimization** - WebP format
3. **Database Indexing** - Faster queries
4. **Caching Strategy** - Redis layer
5. **CDN Integration** - Global delivery

---

## 🤝 Development Team Roles

### **Full Stack Developer Tasks**

1. **Frontend Development**
   - React components
   - Form validation
   - Responsive design
   - State management

2. **Backend Development** (Phase 2)
   - Database schema
   - API endpoints
   - Authentication
   - Real-time features

3. **DevOps**
   - CI/CD pipeline
   - Environment setup
   - Deployment
   - Monitoring

4. **Testing**
   - Unit tests
   - Integration tests
   - E2E tests
   - Performance tests

---

## 📞 Support

For questions or issues:
1. Check documentation in `/guidelines`
2. Review code comments
3. Test with demo credentials
4. Contact system administrator

---

## 📄 License

Proprietary - Bongabong Manpower Development Center

---

**Document Version**: 1.0.0  
**Last Updated**: January 2026  
**Status**: Production Ready (Phase 1) / Planning (Phase 2)  

---

## 🎉 Summary

This BMDC system is a **complete, full-stack web application** with backend (Supabase + Next.js) and frontend (React + TypeScript):

✅ **Complete CRUD Operations** for all entities  
✅ **Four User Roles** - Admin, Staff-Trainees, Staff-Inventory, Trainee  
✅ **Trainee Portal** - Custom dashboard with achievements, attendance, and profile  
✅ **Instructor Management** - Profile management and program assignments  
✅ **Program Sessions** - Complete timeline/schedule system  
✅ **QR Code Attendance** - Scan-to-check-in attendance tracking  
✅ **Multi-step Forms** with validation  
✅ **Activity Logging** with full audit trail  
✅ **Role-Based Access Control** with custom navigation  
✅ **PWA Features** (offline, QR scan, installable)  
✅ **Responsive Design** (mobile, tablet, desktop)  
✅ **Dark Mode Support**  
✅ **Backend API** (Supabase PostgreSQL + Next.js API routes)  
✅ **Frontend Services** (Type-safe API wrappers)  
✅ **Real-time Auto-updates**  
✅ **Comprehensive Documentation** (6 guides, 4,000+ lines)  

**Recent Additions:**
- ✨ Trainee role with self-service portal
- ✨ Profile editing with activity logging
- ✨ Instructor management system
- ✨ Program session scheduling
- ✨ QR code-based attendance system
- ✨ Updated navigation (Settings dropdown, Equipments, Borrowing)
- ✨ Backend services and API routes for all new features

The system is **production-ready** with a **complete backend implementation**!
