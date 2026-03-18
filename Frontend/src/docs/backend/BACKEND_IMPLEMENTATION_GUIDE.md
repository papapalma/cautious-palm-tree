# 🚀 BMDC Backend Implementation Guide
## Node.js + Express + MySQL - Complete Backend System
### February 18, 2026

---

## 📋 Table of Contents

1. [Overview](#overview)
2. [Technology Stack](#technology-stack)
3. [Database Schema](#database-schema)
4. [Project Structure](#project-structure)
5. [API Endpoints](#api-endpoints)
6. [Authentication & Authorization](#authentication--authorization)
7. [Security Implementation](#security-implementation)
8. [Offline Sync Integration](#offline-sync-integration)
9. [Setup Instructions](#setup-instructions)
10. [Testing](#testing)

---

## 📖 Overview

**System:** Bongabong Manpower Development Center (BMDC)  
**Backend:** Node.js + Express  
**Database:** MySQL  
**Authentication:** JWT (JSON Web Tokens)  
**Authorization:** Role-Based Access Control (RBAC)  

**User Roles:**
- **Administrator** (1 user) - Full system access
- **Staff - Trainee Manager** (1 user) - Manages trainee data
- **Staff - Inventory Manager** (1 user) - Manages inventory data

---

## 🛠 Technology Stack

```javascript
Core:
├─ Node.js 18+ (LTS)
├─ Express.js 4.18+
├─ MySQL 8.0+
└─ TypeScript (optional but recommended)

Security:
├─ bcryptjs (password hashing)
├─ jsonwebtoken (JWT authentication)
├─ helmet (security headers)
├─ cors (cross-origin requests)
├─ express-rate-limit (rate limiting)
└─ express-validator (input validation)

Database:
├─ mysql2 (MySQL driver)
├─ sequelize (ORM - optional)
└─ knex (query builder - alternative)

Utilities:
├─ dotenv (environment variables)
├─ morgan (logging)
├─ multer (file uploads)
├─ nodemailer (email notifications)
├─ qrcode (QR code generation)
├─ pdfkit (PDF generation)
└─ date-fns (date utilities)

Testing:
├─ jest (testing framework)
├─ supertest (API testing)
└─ faker (test data generation)

Development:
├─ nodemon (auto-restart)
├─ eslint (linting)
└─ prettier (code formatting)
```

---

## 🗄 Database Schema

### **MySQL Database: `bmdc_db`**

### **1. users Table**
```sql
CREATE TABLE users (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  role ENUM('administrator', 'staff_trainee', 'staff_inventory') NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  last_login TIMESTAMP NULL,
  failed_login_attempts INT DEFAULT 0,
  locked_until TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_username (username),
  INDEX idx_email (email),
  INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

**Seed Data:**
```sql
-- Password: Admin@123 (hashed with bcrypt)
INSERT INTO users (id, username, email, password_hash, full_name, role) VALUES
('admin-001', 'admin', 'admin@bmdc.local', '$2a$10$...', 'BMDC Administrator', 'administrator'),
('staff-001', 'staff_trainee', 'trainee.manager@bmdc.local', '$2a$10$...', 'Trainee Manager', 'staff_trainee'),
('staff-002', 'staff_inventory', 'inventory.manager@bmdc.local', '$2a$10$...', 'Inventory Manager', 'staff_inventory');
```

---

### **2. trainees Table**
```sql
CREATE TABLE trainees (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  trainee_id VARCHAR(20) UNIQUE NOT NULL,
  first_name VARCHAR(50) NOT NULL,
  middle_name VARCHAR(50),
  last_name VARCHAR(50) NOT NULL,
  email VARCHAR(100),
  phone VARCHAR(20),
  date_of_birth DATE,
  gender ENUM('male', 'female', 'other'),
  address TEXT,
  city VARCHAR(50),
  province VARCHAR(50),
  zip_code VARCHAR(10),
  emergency_contact_name VARCHAR(100),
  emergency_contact_phone VARCHAR(20),
  program_id VARCHAR(36),
  enrollment_date DATE,
  completion_date DATE,
  status ENUM('active', 'completed', 'dropped', 'suspended') DEFAULT 'active',
  qr_code TEXT,
  photo_url VARCHAR(255),
  notes TEXT,
  created_by VARCHAR(36),
  updated_by VARCHAR(36),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (program_id) REFERENCES programs(id) ON DELETE SET NULL,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_trainee_id (trainee_id),
  INDEX idx_status (status),
  INDEX idx_program_id (program_id),
  INDEX idx_full_name (last_name, first_name),
  FULLTEXT idx_search (first_name, last_name, email, trainee_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

### **3. programs Table**
```sql
CREATE TABLE programs (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  title VARCHAR(100) NOT NULL,
  description TEXT,
  duration_hours INT,
  start_date DATE,
  end_date DATE,
  max_participants INT,
  current_participants INT DEFAULT 0,
  status ENUM('upcoming', 'ongoing', 'completed', 'cancelled') DEFAULT 'upcoming',
  instructor_name VARCHAR(100),
  location VARCHAR(100),
  requirements TEXT,
  objectives TEXT,
  thumbnail_url VARCHAR(255),
  created_by VARCHAR(36),
  updated_by VARCHAR(36),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_status (status),
  INDEX idx_dates (start_date, end_date),
  FULLTEXT idx_search (title, description)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

### **4. items Table**
```sql
CREATE TABLE items (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  item_code VARCHAR(20) UNIQUE NOT NULL,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  category VARCHAR(50) NOT NULL,
  quantity INT NOT NULL DEFAULT 0,
  unit VARCHAR(20),
  location VARCHAR(100),
  condition_status ENUM('excellent', 'good', 'fair', 'poor', 'damaged') DEFAULT 'good',
  acquisition_date DATE,
  acquisition_cost DECIMAL(10, 2),
  current_value DECIMAL(10, 2),
  status ENUM('available', 'in_use', 'maintenance', 'retired') DEFAULT 'available',
  qr_code TEXT,
  photo_url VARCHAR(255),
  notes TEXT,
  created_by VARCHAR(36),
  updated_by VARCHAR(36),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_item_code (item_code),
  INDEX idx_category (category),
  INDEX idx_status (status),
  FULLTEXT idx_search (item_code, name, description, category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

### **5. lendings Table**
```sql
CREATE TABLE lendings (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  lending_code VARCHAR(20) UNIQUE NOT NULL,
  trainee_id VARCHAR(36) NOT NULL,
  item_id VARCHAR(36) NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  purpose TEXT,
  date_borrowed DATE NOT NULL,
  expected_return_date DATE NOT NULL,
  actual_return_date DATE,
  status ENUM('active', 'returned', 'overdue', 'lost', 'damaged') DEFAULT 'active',
  condition_on_borrow ENUM('excellent', 'good', 'fair', 'poor') DEFAULT 'good',
  condition_on_return ENUM('excellent', 'good', 'fair', 'poor'),
  notes TEXT,
  penalty_amount DECIMAL(10, 2) DEFAULT 0.00,
  penalty_paid BOOLEAN DEFAULT FALSE,
  approved_by VARCHAR(36),
  returned_to VARCHAR(36),
  created_by VARCHAR(36),
  updated_by VARCHAR(36),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (trainee_id) REFERENCES trainees(id) ON DELETE CASCADE,
  FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE,
  FOREIGN KEY (approved_by) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (returned_to) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_lending_code (lending_code),
  INDEX idx_trainee_id (trainee_id),
  INDEX idx_item_id (item_id),
  INDEX idx_status (status),
  INDEX idx_dates (date_borrowed, expected_return_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

### **6. activity_logs Table**
```sql
CREATE TABLE activity_logs (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  user_id VARCHAR(36) NOT NULL,
  action VARCHAR(50) NOT NULL,
  entity_type VARCHAR(50) NOT NULL,
  entity_id VARCHAR(36),
  changes JSON,
  ip_address VARCHAR(45),
  user_agent TEXT,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id),
  INDEX idx_entity (entity_type, entity_id),
  INDEX idx_timestamp (timestamp),
  INDEX idx_action (action)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

### **7. anomalies Table**
```sql
CREATE TABLE anomalies (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  type VARCHAR(50) NOT NULL,
  severity ENUM('low', 'medium', 'high', 'critical') NOT NULL,
  entity_type VARCHAR(50) NOT NULL,
  entity_id VARCHAR(36) NOT NULL,
  description TEXT NOT NULL,
  details JSON,
  status ENUM('pending', 'investigating', 'resolved', 'false_positive', 'ignored') DEFAULT 'pending',
  assigned_to VARCHAR(36),
  resolved_by VARCHAR(36),
  resolution_notes TEXT,
  resolved_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (resolved_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_type (type),
  INDEX idx_severity (severity),
  INDEX idx_status (status),
  INDEX idx_entity (entity_type, entity_id),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

### **8. cms_settings Table**
```sql
CREATE TABLE cms_settings (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  setting_key VARCHAR(50) UNIQUE NOT NULL,
  setting_value JSON NOT NULL,
  updated_by VARCHAR(36),
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_setting_key (setting_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

**Default CMS Settings:**
```sql
INSERT INTO cms_settings (setting_key, setting_value) VALUES
('site_name', '{"value": "Bongabong Manpower Development Center"}'),
('site_tagline', '{"value": "Empowering Communities Through Quality Training"}'),
('hero_title', '{"value": "Transform Your Future"}'),
('hero_description', '{"value": "Join BMDC and unlock your potential..."}'),
('contact_email', '{"value": "info@bmdc.local"}'),
('contact_phone', '{"value": "+63 123 456 7890"}'),
('address', '{"value": "Bongabong, Oriental Mindoro, Philippines"}');
```

---

### **9. refresh_tokens Table**
```sql
CREATE TABLE refresh_tokens (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  user_id VARCHAR(36) NOT NULL,
  token VARCHAR(500) NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id),
  INDEX idx_token (token(255)),
  INDEX idx_expires_at (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## 📁 Project Structure

```
bmdc-backend/
├── src/
│   ├── config/
│   │   ├── database.js          # MySQL connection config
│   │   ├── auth.js              # JWT & auth config
│   │   └── upload.js            # File upload config
│   │
│   ├── middleware/
│   │   ├── auth.js              # Authentication middleware
│   │   ├── rbac.js              # Role-based access control
│   │   ├── validate.js          # Input validation
│   │   ├── errorHandler.js      # Error handling
│   │   ├── rateLimiter.js       # Rate limiting
│   │   ├── security.js          # Security headers
│   │   └── logger.js            # Request logging
│   │
│   ├── models/
│   │   ├── User.js              # User model
│   │   ├── Trainee.js           # Trainee model
│   │   ├── Item.js              # Item model
│   │   ├── Lending.js           # Lending model
│   │   ├── Program.js           # Program model
│   │   ├── ActivityLog.js       # Activity log model
│   │   ├── Anomaly.js           # Anomaly model
│   │   └── index.js             # Model exports
│   │
│   ├── controllers/
│   │   ├── authController.js    # Authentication endpoints
│   │   ├── userController.js    # User management
│   │   ├── traineeController.js # Trainee CRUD
│   │   ├── itemController.js    # Inventory CRUD
│   │   ├── lendingController.js # Lending operations
│   │   ├── programController.js # Program management
│   │   ├── reportController.js  # Reports & analytics
│   │   ├── activityController.js # Activity logs
│   │   ├── anomalyController.js # Anomaly detection
│   │   └── cmsController.js     # CMS settings
│   │
│   ├── routes/
│   │   ├── auth.js              # Auth routes
│   │   ├── users.js             # User routes
│   │   ├── trainees.js          # Trainee routes
│   │   ├── items.js             # Item routes
│   │   ├── lendings.js          # Lending routes
│   │   ├── programs.js          # Program routes
│   │   ├── reports.js           # Report routes
│   │   ├── activities.js        # Activity log routes
│   │   ├── anomalies.js         # Anomaly routes
│   │   └── cms.js               # CMS routes
│   │
│   ├── services/
│   │   ├── activityLogger.js    # Activity logging service
│   │   ├── anomalyDetector.js   # Anomaly detection service
│   │   ├── emailService.js      # Email notifications
│   │   ├── qrService.js         # QR code generation
│   │   ├── pdfService.js        # PDF generation
│   │   └── syncService.js       # Offline sync handling
│   │
│   ├── utils/
│   │   ├── validation.js        # Input validators
│   │   ├── security.js          # Security utilities
│   │   ├── helpers.js           # Helper functions
│   │   └── constants.js         # Constants & enums
│   │
│   ├── database/
│   │   ├── migrations/          # Database migrations
│   │   └── seeds/               # Database seeders
│   │
│   └── app.js                   # Express app setup
│
├── tests/
│   ├── unit/                    # Unit tests
│   ├── integration/             # Integration tests
│   └── e2e/                     # End-to-end tests
│
├── uploads/                     # Uploaded files
│   ├── images/
│   └── documents/
│
├── logs/                        # Application logs
│
├── .env                         # Environment variables
├── .env.example                 # Example env file
├── .gitignore                   # Git ignore
├── package.json                 # Dependencies
├── server.js                    # Entry point
└── README.md                    # Documentation
```

---

## 🔐 Authentication & Authorization

### **JWT Token Structure**

**Access Token (15 minutes):**
```javascript
{
  userId: "admin-001",
  username: "admin",
  role: "administrator",
  iat: 1708329600,
  exp: 1708330500
}
```

**Refresh Token (7 days):**
```javascript
{
  userId: "admin-001",
  type: "refresh",
  iat: 1708329600,
  exp: 1708934400
}
```

### **Role Permissions Matrix**

```javascript
const PERMISSIONS = {
  administrator: {
    trainees: ['create', 'read', 'update', 'delete', 'export'],
    items: ['create', 'read', 'update', 'delete', 'export'],
    lendings: ['create', 'read', 'update', 'delete', 'approve', 'export'],
    programs: ['create', 'read', 'update', 'delete', 'export'],
    users: ['create', 'read', 'update', 'delete'],
    reports: ['view_all', 'export'],
    activityLogs: ['read', 'export'],
    anomalies: ['read', 'resolve', 'export'],
    cms: ['read', 'update'],
    settings: ['read', 'update']
  },
  
  staff_trainee: {
    trainees: ['create', 'read', 'update', 'delete', 'export'],
    programs: ['read', 'export'],
    lendings: ['read'],
    reports: ['view_trainees'],
    anomalies: ['read', 'resolve'],
    settings: ['read']
  },
  
  staff_inventory: {
    items: ['create', 'read', 'update', 'delete', 'export'],
    lendings: ['create', 'read', 'update', 'approve', 'export'],
    reports: ['view_inventory'],
    anomalies: ['read', 'resolve'],
    settings: ['read']
  }
};
```

---

## 🌐 API Endpoints

### **Base URL:** `http://localhost:5000/api/v1`

### **Authentication Endpoints**

#### **POST /auth/register** (Admin only)
Create new user account

**Request:**
```json
{
  "username": "newuser",
  "email": "newuser@bmdc.local",
  "password": "SecurePass@123",
  "fullName": "New User",
  "role": "staff_trainee"
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "message": "User created successfully",
  "data": {
    "id": "user-123",
    "username": "newuser",
    "email": "newuser@bmdc.local",
    "fullName": "New User",
    "role": "staff_trainee"
  }
}
```

---

#### **POST /auth/login**
User login

**Request:**
```json
{
  "username": "admin",
  "password": "Admin@123"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "admin-001",
      "username": "admin",
      "email": "admin@bmdc.local",
      "fullName": "BMDC Administrator",
      "role": "administrator"
    },
    "tokens": {
      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "expiresIn": 900
    }
  }
}
```

---

#### **POST /auth/refresh**
Refresh access token

**Request:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresIn": 900
  }
}
```

---

#### **POST /auth/logout**
Logout user (invalidate tokens)

**Headers:**
```
Authorization: Bearer <accessToken>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Logout successful"
}
```

---

#### **POST /auth/change-password**
Change user password

**Headers:**
```
Authorization: Bearer <accessToken>
```

**Request:**
```json
{
  "currentPassword": "OldPass@123",
  "newPassword": "NewPass@456"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Password changed successfully"
}
```

---

### **Trainee Endpoints**

#### **GET /trainees**
Get all trainees (with pagination, filtering, search)

**Headers:**
```
Authorization: Bearer <accessToken>
```

**Query Parameters:**
```
?page=1
&limit=20
&status=active
&program=program-123
&search=john
&sortBy=lastName
&sortOrder=asc
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "trainees": [
      {
        "id": "trainee-001",
        "traineeId": "BMDC-2024-001",
        "firstName": "John",
        "middleName": "Doe",
        "lastName": "Smith",
        "email": "john.smith@email.com",
        "phone": "+63 912 345 6789",
        "dateOfBirth": "2000-01-15",
        "gender": "male",
        "address": "123 Main St",
        "city": "Bongabong",
        "province": "Oriental Mindoro",
        "emergencyContactName": "Jane Smith",
        "emergencyContactPhone": "+63 912 345 6780",
        "programId": "program-123",
        "program": {
          "id": "program-123",
          "title": "Web Development Bootcamp"
        },
        "enrollmentDate": "2024-01-15",
        "completionDate": null,
        "status": "active",
        "qrCode": "data:image/png;base64,...",
        "photoUrl": "/uploads/images/trainee-001.jpg",
        "createdAt": "2024-01-15T08:00:00Z",
        "updatedAt": "2024-01-15T08:00:00Z"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 5,
      "totalItems": 87,
      "itemsPerPage": 20,
      "hasNext": true,
      "hasPrev": false
    }
  }
}
```

---

#### **GET /trainees/:id**
Get single trainee by ID

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "id": "trainee-001",
    "traineeId": "BMDC-2024-001",
    "firstName": "John",
    // ... all trainee fields
    "lendings": [
      {
        "id": "lending-001",
        "lendingCode": "LEND-2024-001",
        "item": {
          "id": "item-001",
          "name": "Laptop"
        },
        "status": "active",
        "dateBorrowed": "2024-02-01"
      }
    ]
  }
}
```

---

#### **POST /trainees**
Create new trainee

**Permission Required:** `trainees:create`

**Request:**
```json
{
  "firstName": "John",
  "middleName": "Doe",
  "lastName": "Smith",
  "email": "john.smith@email.com",
  "phone": "+63 912 345 6789",
  "dateOfBirth": "2000-01-15",
  "gender": "male",
  "address": "123 Main St",
  "city": "Bongabong",
  "province": "Oriental Mindoro",
  "zipCode": "5205",
  "emergencyContactName": "Jane Smith",
  "emergencyContactPhone": "+63 912 345 6780",
  "programId": "program-123",
  "enrollmentDate": "2024-01-15"
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "message": "Trainee created successfully",
  "data": {
    "id": "trainee-002",
    "traineeId": "BMDC-2024-002",
    "firstName": "John",
    // ... all trainee fields
    "qrCode": "data:image/png;base64,..."
  }
}
```

---

#### **PUT /trainees/:id**
Update trainee

**Permission Required:** `trainees:update`

**Request:**
```json
{
  "phone": "+63 912 345 9999",
  "address": "456 New Street",
  "status": "completed",
  "completionDate": "2024-06-15"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Trainee updated successfully",
  "data": {
    "id": "trainee-001",
    // ... updated trainee data
  }
}
```

---

#### **DELETE /trainees/:id**
Delete trainee

**Permission Required:** `trainees:delete`

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Trainee deleted successfully"
}
```

---

#### **POST /trainees/:id/photo**
Upload trainee photo

**Request:** `multipart/form-data`
```
photo: [image file]
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Photo uploaded successfully",
  "data": {
    "photoUrl": "/uploads/images/trainee-001.jpg"
  }
}
```

---

### **Item Endpoints**

#### **GET /items**
Get all items

**Query Parameters:**
```
?page=1
&limit=20
&category=equipment
&status=available
&search=laptop
```

**Response:** Similar to trainees endpoint

---

#### **POST /items**
Create new item

**Permission Required:** `items:create`

**Request:**
```json
{
  "name": "Laptop - Dell Latitude",
  "description": "Business laptop for training",
  "category": "equipment",
  "quantity": 10,
  "unit": "pieces",
  "location": "IT Room",
  "conditionStatus": "excellent",
  "acquisitionDate": "2024-01-15",
  "acquisitionCost": 45000.00,
  "currentValue": 40000.00
}
```

**Response:** `201 Created`

---

### **Lending Endpoints**

#### **GET /lendings**
Get all lendings

**Query Parameters:**
```
?status=active
&traineeId=trainee-001
&itemId=item-001
&overdue=true
```

---

#### **POST /lendings**
Create new lending

**Permission Required:** `lendings:create`

**Request:**
```json
{
  "traineeId": "trainee-001",
  "itemId": "item-001",
  "quantity": 1,
  "purpose": "Project work",
  "dateBorrowed": "2024-02-18",
  "expectedReturnDate": "2024-03-18",
  "conditionOnBorrow": "good"
}
```

**Response:** `201 Created`

---

#### **PUT /lendings/:id/return**
Process item return

**Permission Required:** `lendings:update`

**Request:**
```json
{
  "actualReturnDate": "2024-03-15",
  "conditionOnReturn": "good",
  "notes": "Returned in good condition",
  "penaltyAmount": 0.00
}
```

**Response:** `200 OK`

---

### **Program Endpoints**

#### **GET /programs**
Get all programs

**Query Parameters:**
```
?status=ongoing
&startDate=2024-01-01
&endDate=2024-12-31
```

---

#### **POST /programs**
Create new program

**Permission Required:** `programs:create`

**Request:**
```json
{
  "title": "Web Development Bootcamp",
  "description": "Comprehensive web development course",
  "durationHours": 240,
  "startDate": "2024-03-01",
  "endDate": "2024-06-30",
  "maxParticipants": 30,
  "instructorName": "John Developer",
  "location": "Main Training Room",
  "requirements": "Basic computer skills",
  "objectives": "Build full-stack applications"
}
```

**Response:** `201 Created`

---

### **Report Endpoints**

#### **GET /reports/dashboard**
Get dashboard statistics

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "trainees": {
      "total": 150,
      "active": 87,
      "completed": 50,
      "dropped": 13
    },
    "items": {
      "total": 250,
      "available": 180,
      "inUse": 60,
      "maintenance": 10
    },
    "lendings": {
      "active": 45,
      "overdue": 5,
      "returned": 320
    },
    "programs": {
      "ongoing": 3,
      "upcoming": 2,
      "completed": 8
    }
  }
}
```

---

#### **GET /reports/trainees**
Get trainee report

**Query Parameters:**
```
?startDate=2024-01-01
&endDate=2024-12-31
&program=program-123
&status=completed
&format=json|pdf|excel
```

---

#### **GET /reports/inventory**
Get inventory report

---

#### **GET /reports/lendings**
Get lending report

---

### **Activity Log Endpoints**

#### **GET /activities**
Get activity logs (Admin only)

**Permission Required:** `activityLogs:read`

**Query Parameters:**
```
?page=1
&limit=50
&userId=admin-001
&action=create
&entityType=trainee
&startDate=2024-01-01
&endDate=2024-02-18
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "activities": [
      {
        "id": "log-001",
        "user": {
          "id": "admin-001",
          "username": "admin",
          "fullName": "BMDC Administrator"
        },
        "action": "create",
        "entityType": "trainee",
        "entityId": "trainee-001",
        "changes": {
          "before": null,
          "after": {
            "firstName": "John",
            "lastName": "Smith"
          }
        },
        "ipAddress": "192.168.1.100",
        "timestamp": "2024-02-18T10:30:00Z"
      }
    ],
    "pagination": { /* ... */ }
  }
}
```

---

### **Anomaly Endpoints**

#### **GET /anomalies**
Get anomalies

**Permission Required:** `anomalies:read`

**Query Parameters:**
```
?severity=high
&status=pending
&type=overdue_lending
```

---

#### **PUT /anomalies/:id/resolve**
Resolve anomaly

**Permission Required:** `anomalies:resolve`

**Request:**
```json
{
  "status": "resolved",
  "resolutionNotes": "Issue has been addressed"
}
```

---

### **CMS Endpoints**

#### **GET /cms/settings**
Get all CMS settings

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "siteName": "Bongabong Manpower Development Center",
    "siteTagline": "Empowering Communities...",
    "heroTitle": "Transform Your Future",
    // ... other settings
  }
}
```

---

#### **PUT /cms/settings**
Update CMS settings (Admin only)

**Permission Required:** `cms:update`

**Request:**
```json
{
  "siteName": "BMDC - New Name",
  "contactEmail": "newemail@bmdc.local"
}
```

---

## 🔒 Security Implementation

### **Password Requirements**
```javascript
- Minimum 8 characters
- At least 1 uppercase letter
- At least 1 lowercase letter
- At least 1 number
- At least 1 special character
- Not in common passwords list
- Not similar to username/email
```

### **Rate Limiting**
```javascript
// Login endpoint
- 5 attempts per 15 minutes per IP
- Account lockout after 5 failed attempts (30 min)

// API endpoints
- 100 requests per 15 minutes per user
- 1000 requests per 15 minutes per IP

// Password reset
- 3 attempts per hour per email
```

### **Security Headers**
```javascript
helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
  },
})
```

### **Input Validation**
```javascript
// Use express-validator for all inputs
const { body, param, query } = require('express-validator');

// Example: Trainee creation validation
const validateTraineeCreation = [
  body('firstName')
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('First name must be 1-50 characters'),
  body('email')
    .optional()
    .isEmail()
    .normalizeEmail()
    .withMessage('Invalid email format'),
  body('phone')
    .optional()
    .matches(/^\+63\s?\d{3}\s?\d{3}\s?\d{4}$/)
    .withMessage('Invalid phone format'),
  // ... more validations
];
```

### **SQL Injection Prevention**
```javascript
// Use parameterized queries ALWAYS
const query = 'SELECT * FROM trainees WHERE id = ?';
const [rows] = await db.execute(query, [traineeId]);

// NEVER concatenate user input:
// ❌ const query = `SELECT * FROM trainees WHERE id = '${traineeId}'`;
```

### **XSS Prevention**
```javascript
// Sanitize all user inputs
const xss = require('xss');

const sanitizeInput = (input) => {
  return xss(input, {
    whiteList: {},
    stripIgnoreTag: true,
  });
};
```

---

## 🔄 Offline Sync Integration

### **Sync Endpoint**

#### **POST /sync/batch**
Batch sync offline operations

**Headers:**
```
Authorization: Bearer <accessToken>
```

**Request:**
```json
{
  "operations": [
    {
      "id": "temp-001",
      "type": "create",
      "entity": "trainee",
      "data": {
        "firstName": "John",
        "lastName": "Smith",
        // ... trainee data
      },
      "timestamp": "2024-02-18T10:00:00Z"
    },
    {
      "id": "temp-002",
      "type": "update",
      "entity": "item",
      "entityId": "item-123",
      "data": {
        "quantity": 15
      },
      "timestamp": "2024-02-18T10:05:00Z"
    },
    {
      "id": "temp-003",
      "type": "delete",
      "entity": "lending",
      "entityId": "lending-456",
      "timestamp": "2024-02-18T10:10:00Z"
    }
  ]
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "processed": 3,
    "succeeded": 2,
    "failed": 1,
    "results": [
      {
        "id": "temp-001",
        "status": "success",
        "serverId": "trainee-150"
      },
      {
        "id": "temp-002",
        "status": "success"
      },
      {
        "id": "temp-003",
        "status": "failed",
        "error": "Entity not found"
      }
    ]
  }
}
```

### **Conflict Resolution**

```javascript
/**
 * Conflict Resolution Strategy: Last Write Wins
 * 
 * If a record was modified on the server after the client's 
 * last sync, the client's changes will overwrite server data.
 * 
 * The updatedAt timestamp is used for conflict detection.
 */

// Pseudo-code for conflict handling
if (clientTimestamp > serverRecord.updatedAt) {
  // Client has newer data - accept changes
  updateRecord(clientData);
} else {
  // Server has newer data - return conflict error
  return {
    status: 'conflict',
    serverData: serverRecord,
    clientData: clientData,
    resolution: 'manual' // or 'server_wins', 'client_wins'
  };
}
```

---

## ⚙️ Setup Instructions

### **1. Prerequisites**
```bash
# Install Node.js (v18 or higher)
node --version  # Should show v18.x.x or higher

# Install MySQL (v8.0 or higher)
mysql --version  # Should show 8.0.x or higher

# Install Git
git --version
```

---

### **2. Clone & Setup**
```bash
# Create project directory
mkdir bmdc-backend
cd bmdc-backend

# Initialize Node.js project
npm init -y

# Install dependencies
npm install express mysql2 bcryptjs jsonwebtoken dotenv cors helmet \
  express-rate-limit express-validator morgan multer uuid date-fns \
  qrcode pdfkit nodemailer

# Install dev dependencies
npm install --save-dev nodemon jest supertest eslint prettier
```

---

### **3. Environment Configuration**

Create `.env` file:
```env
# Server Configuration
NODE_ENV=development
PORT=5000
API_VERSION=v1

# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_NAME=bmdc_db
DB_USER=bmdc_user
DB_PASSWORD=your_secure_password

# JWT Configuration
JWT_SECRET=your_jwt_secret_key_here_min_32_chars
JWT_REFRESH_SECRET=your_refresh_secret_key_here_min_32_chars
JWT_ACCESS_EXPIRATION=15m
JWT_REFRESH_EXPIRATION=7d

# Security
BCRYPT_ROUNDS=10
MAX_LOGIN_ATTEMPTS=5
LOCKOUT_DURATION=30m

# Rate Limiting
RATE_LIMIT_WINDOW=15m
RATE_LIMIT_MAX_REQUESTS=100

# File Upload
MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads

# Email Configuration (optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM=noreply@bmdc.local

# Frontend URL
FRONTEND_URL=http://localhost:3000

# Logging
LOG_LEVEL=debug
```

---

### **4. Database Setup**

```bash
# Login to MySQL
mysql -u root -p

# Create database and user
CREATE DATABASE bmdc_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'bmdc_user'@'localhost' IDENTIFIED BY 'your_secure_password';
GRANT ALL PRIVILEGES ON bmdc_db.* TO 'bmdc_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;

# Run migrations (execute all CREATE TABLE statements)
mysql -u bmdc_user -p bmdc_db < database/schema.sql

# Run seeders (insert default data)
mysql -u bmdc_user -p bmdc_db < database/seeds.sql
```

---

### **5. Project Files**

Create main server file `server.js`:
```javascript
require('dotenv').config();
const app = require('./src/app');

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 BMDC Backend Server running on port ${PORT}`);
  console.log(`📝 API Documentation: http://localhost:${PORT}/api/v1/docs`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV}`);
});
```

---

### **6. Run Development Server**

Add to `package.json`:
```json
{
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js",
    "test": "jest --coverage",
    "lint": "eslint src/**/*.js",
    "format": "prettier --write src/**/*.js"
  }
}
```

Run server:
```bash
npm run dev
```

---

## 🧪 Testing

### **Unit Tests Example**

```javascript
// tests/unit/models/User.test.js
const User = require('../../../src/models/User');

describe('User Model', () => {
  test('should hash password before saving', async () => {
    const user = await User.create({
      username: 'testuser',
      email: 'test@example.com',
      password: 'Test@123',
      fullName: 'Test User',
      role: 'staff_trainee'
    });
    
    expect(user.password).not.toBe('Test@123');
    expect(await user.comparePassword('Test@123')).toBe(true);
  });
  
  test('should validate email format', async () => {
    const invalidUser = {
      username: 'testuser',
      email: 'invalid-email',
      password: 'Test@123',
    };
    
    await expect(User.create(invalidUser)).rejects.toThrow();
  });
});
```

### **Integration Tests Example**

```javascript
// tests/integration/auth.test.js
const request = require('supertest');
const app = require('../../src/app');

describe('Auth Endpoints', () => {
  test('POST /api/v1/auth/login - should login successfully', async () => {
    const response = await request(app)
      .post('/api/v1/auth/login')
      .send({
        username: 'admin',
        password: 'Admin@123'
      });
      
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toHaveProperty('tokens');
    expect(response.body.data.tokens).toHaveProperty('accessToken');
  });
  
  test('POST /api/v1/auth/login - should fail with wrong password', async () => {
    const response = await request(app)
      .post('/api/v1/auth/login')
      .send({
        username: 'admin',
        password: 'WrongPassword'
      });
      
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });
});
```

---

## 📊 Performance Optimization

### **Database Indexes**
```sql
-- Already included in schema, but important to note:
-- Indexes on foreign keys
-- Indexes on frequently queried columns
-- Fulltext indexes for search
-- Composite indexes for common queries
```

### **Query Optimization**
```javascript
// Use connection pooling
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Use SELECT only needed columns
const query = 'SELECT id, firstName, lastName FROM trainees';
// ❌ NOT: SELECT * FROM trainees

// Use LIMIT for large datasets
const query = 'SELECT * FROM activity_logs ORDER BY timestamp DESC LIMIT 100';

// Use prepared statements
const [rows] = await pool.execute(
  'SELECT * FROM trainees WHERE status = ? AND programId = ?',
  [status, programId]
);
```

### **Caching Strategy**
```javascript
// Implement Redis for caching (optional but recommended)
const redis = require('redis');
const client = redis.createClient();

// Cache frequently accessed data
async function getTrainee(id) {
  // Check cache first
  const cached = await client.get(`trainee:${id}`);
  if (cached) return JSON.parse(cached);
  
  // If not in cache, query database
  const trainee = await db.query('SELECT * FROM trainees WHERE id = ?', [id]);
  
  // Store in cache (expire after 5 minutes)
  await client.setex(`trainee:${id}`, 300, JSON.stringify(trainee));
  
  return trainee;
}
```

---

## 📚 Additional Resources

### **API Documentation**
Use Swagger/OpenAPI for API documentation:
```bash
npm install swagger-ui-express swagger-jsdoc
```

### **Logging**
Implement structured logging:
```bash
npm install winston
```

### **Monitoring**
Set up monitoring and alerting:
```bash
npm install pm2  # Process manager
npm install newrelic  # APM (optional)
```

---

## ✅ Implementation Checklist

```
Setup:
☐ Initialize Node.js project
☐ Install dependencies
☐ Configure environment variables
☐ Setup MySQL database
☐ Create database schema
☐ Seed initial data

Core Features:
☐ Implement database connection
☐ Create models
☐ Implement authentication (JWT)
☐ Implement RBAC middleware
☐ Create controllers
☐ Setup routes
☐ Implement validation
☐ Implement error handling

Security:
☐ Add rate limiting
☐ Add security headers
☐ Implement input sanitization
☐ Add SQL injection prevention
☐ Add XSS prevention
☐ Implement CORS properly

Services:
☐ Activity logging service
☐ Anomaly detection service
☐ QR code generation
☐ PDF generation
☐ Email service
☐ Offline sync handling

Testing:
☐ Write unit tests
☐ Write integration tests
☐ Test all endpoints
☐ Test authentication
☐ Test authorization
☐ Test edge cases

Documentation:
☐ API documentation (Swagger)
☐ README file
☐ Environment setup guide
☐ Deployment guide

Deployment:
☐ Setup production database
☐ Configure production environment
☐ Setup HTTPS
☐ Configure domain
☐ Setup monitoring
☐ Setup backups
☐ Deploy application
```

---

## 🎯 Next Steps

1. **Implement the backend** following this guide
2. **Test all endpoints** using Postman or similar tool
3. **Update frontend** to use real API endpoints
4. **Test offline sync** functionality
5. **Deploy to production** server
6. **Monitor and maintain** the system

---

**📞 Support:** For questions or issues, refer to the documentation or contact the development team.

**📅 Document Version:** 1.0  
**🗓 Last Updated:** February 18, 2026  
**✅ Status:** Complete & Ready for Implementation
