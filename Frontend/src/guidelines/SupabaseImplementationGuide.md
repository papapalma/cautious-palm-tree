# BMDC Supabase Backend Implementation Guide
## Complete Step-by-Step Development Plan

---

## 📚 Table of Contents

1. [System Architecture Overview](#system-architecture-overview)
2. [Current System Analysis](#current-system-analysis)
3. [Supabase Setup Guide](#supabase-setup-guide)
4. [Database Schema Design](#database-schema-design)
5. [Backend Logic Implementation](#backend-logic-implementation)
6. [Frontend Integration](#frontend-integration)
7. [Testing & Deployment](#testing--deployment)

---

## 🏗️ System Architecture Overview

### **Current Architecture (LocalStorage-Based)**

```
┌─────────────────────────────────────────────────────────────┐
│                     BMDC Web Application                      │
│                   (React + TypeScript + Tailwind)             │
└───────────────────────────────┬─────────────────────────────┘
                                │
                    ┌───────────┴───────────┐
                    │   React Components    │
                    │  - Pages (UI Layer)   │
                    │  - State Management   │
                    └───────────┬───────────┘
                                │
                    ┌───────────┴───────────┐
                    │   Context Providers   │
                    │  - AuthContext        │
                    │  - ThemeContext       │
                    └───────────┬───────────┘
                                │
                    ┌───────────┴───────────┐
                    │   Utility Functions   │
                    │  - activityLogger.ts  │
                    │  - pdfGenerator.ts    │
                    │  - pwa.ts             │
                    └───────────┬───────────┘
                                │
                    ┌───────────┴───────────┐
                    │   Browser Storage     │
                    │  - LocalStorage       │
                    │  - SessionStorage     │
                    │  - IndexedDB (PWA)    │
                    └───────────────────────┘
```

### **Target Architecture (Supabase Backend)**

```
┌─────────────────────────────────────────────────────────────┐
│                     BMDC Web Application                      │
│                   (React + TypeScript + Tailwind)             │
└───────────────────────────────┬─────────────────────────────┘
                                │
                    ┌───────────┴───────────┐
                    │   React Components    │
                    │  - Pages (UI Layer)   │
                    │  - Custom Hooks       │
                    └───────────┬───────────┘
                                │
                    ┌───────────┴───────────┐
                    │  Supabase Client SDK  │
                    │  - Real-time Updates  │
                    │  - Type-safe Queries  │
                    └───────────┬───────────┘
                                │
                    ┌───────────┴───────────┐
                    │   API Layer           │
                    │  - CRUD Operations    │
                    │  - Business Logic     │
                    │  - Error Handling     │
                    └───────────┬───────────┘
                                │
                    ┌───────────┴───────────┐
                    │   Supabase Backend    │
                    ├───────────────────────┤
                    │  PostgreSQL Database  │
                    │  - Tables & Relations │
                    │  - Triggers & Functions│
                    │  - Row-Level Security │
                    ├───────────────────────┤
                    │  Authentication       │
                    │  - JWT Tokens         │
                    │  - User Management    │
                    ├───────────────────────┤
                    │  Storage              │
                    │  - Photo Uploads      │
                    │  - File Management    │
                    ├───────────────────────┤
                    │  Real-time            │
                    │  - Live Updates       │
                    │  - Subscriptions      │
                    └───────────────────────┘
```

---

## 🔍 Current System Analysis

### **Data Flow Example: Creating a Trainee**

#### **Current Implementation (LocalStorage)**

```typescript
// User fills form → Submit button clicked

// 1. Frontend validation
const formData = {
  firstName: "Juan",
  lastName: "Dela Cruz",
  // ... other fields
};

// 2. Generate ID
const traineeId = `trainee_${Date.now()}_${Math.random()}`;

// 3. Create trainee object
const newTrainee = {
  id: traineeId,
  ...formData,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

// 4. Get existing trainees from localStorage
const trainees = JSON.parse(
  localStorage.getItem('bmdc-trainees') || '[]'
);

// 5. Add new trainee
trainees.push(newTrainee);

// 6. Save back to localStorage
localStorage.setItem('bmdc-trainees', JSON.stringify(trainees));

// 7. Log activity
traineeLogger.created(newTrainee.name, traineeId);

// 8. Update UI
navigate('/trainees');
toast.success('Trainee created!');
```

**Problems with this approach:**
- ❌ No data validation (beyond frontend)
- ❌ No concurrent access control
- ❌ Limited storage (5-10MB)
- ❌ No backup/recovery
- ❌ Single-user only
- ❌ No server-side security
- ❌ Manual ID generation
- ❌ No referential integrity

#### **Target Implementation (Supabase)**

```typescript
// User fills form → Submit button clicked

// 1. Frontend validation
const formData = {
  firstName: "Juan",
  lastName: "Dela Cruz",
  // ... other fields
};

// 2. Call Supabase API
const { data: newTrainee, error } = await supabase
  .from('trainees')
  .insert({
    first_name: formData.firstName,  // snake_case for DB
    last_name: formData.lastName,
    // ... other fields
  })
  .select()
  .single();

// 3. Server-side processing (automatic)
//    - UUID generation
//    - Timestamp creation
//    - Data validation
//    - Referential integrity checks
//    - Row-level security checks
//    - Trigger execution

// 4. Log activity (automatic via trigger)
//    - Activity log created in database

// 5. Real-time update (automatic)
//    - All subscribed clients receive update

// 6. Update UI
if (error) {
  toast.error('Failed to create trainee');
} else {
  navigate('/trainees');
  toast.success('Trainee created!');
}
```

**Benefits:**
- ✅ Server-side validation
- ✅ Automatic ID generation (UUID)
- ✅ Concurrent access control
- ✅ Unlimited storage
- ✅ Automatic backups
- ✅ Multi-user support
- ✅ Row-level security
- ✅ Referential integrity
- ✅ Real-time updates
- ✅ ACID compliance

---

## 🚀 Supabase Setup Guide

### **Phase 1: Create Supabase Project**

#### **Step 1: Sign Up for Supabase**

1. Go to https://supabase.com
2. Click "Start your project"
3. Sign in with GitHub (recommended) or email
4. Verify your email address

#### **Step 2: Create New Project**

```bash
1. Click "New Project"
2. Select your organization (or create one)
3. Fill in project details:
   - Name: bmdc-production
   - Database Password: [Generate strong password - SAVE THIS!]
   - Region: Southeast Asia (Singapore) [closest to Philippines]
   - Pricing Plan: Free (for development/testing)
4. Click "Create new project"
5. Wait 2-3 minutes for provisioning
```

#### **Step 3: Get Project Credentials**

```bash
1. Go to Project Settings (gear icon)
2. Click "API" tab
3. Copy these values:

   Project URL: https://xxxxx.supabase.co
   Anon (public) key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   Service role key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9... [KEEP SECRET]

4. Save these in a safe place (password manager)
```

### **Phase 2: Local Development Setup**

#### **Step 1: Install Supabase Client**

```bash
# In your project directory
npm install @supabase/supabase-js

# Install TypeScript types
npm install --save-dev @types/node
```

#### **Step 2: Create Environment Variables**

```bash
# Create .env.local file in project root
touch .env.local

# Add credentials (DO NOT COMMIT TO GIT)
echo "VITE_SUPABASE_URL=https://xxxxx.supabase.co" >> .env.local
echo "VITE_SUPABASE_ANON_KEY=your-anon-key-here" >> .env.local
```

**Important:** Add `.env.local` to `.gitignore`

```bash
# .gitignore
.env.local
.env*.local
```

#### **Step 3: Create Supabase Client**

```typescript
// src/lib/supabase.ts

import { createClient } from '@supabase/supabase-js';
import type { Database } from './database.types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
});

// Helper function to check connection
export async function checkSupabaseConnection() {
  try {
    const { data, error } = await supabase.from('trainees').select('count');
    if (error) throw error;
    return { connected: true, message: 'Connected to Supabase' };
  } catch (error) {
    console.error('Supabase connection error:', error);
    return { connected: false, message: 'Failed to connect to Supabase' };
  }
}
```

---

## 🗄️ Database Schema Design

### **Step 1: Open Supabase SQL Editor**

```bash
1. Go to Supabase Dashboard
2. Click "SQL Editor" in left sidebar
3. Click "New query"
4. Name it: "Initial Schema Setup"
```

### **Step 2: Create Database Schema**

Copy and paste this complete schema:

```sql
-- =====================================================
-- BMDC DATABASE SCHEMA
-- Version: 1.0
-- Description: Complete schema for trainee management
-- =====================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- 1. TRAINEES TABLE
-- =====================================================
CREATE TABLE public.trainees (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Personal Information
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    middle_name VARCHAR(100),
    suffix VARCHAR(20),
    
    -- Demographics
    sex VARCHAR(10) NOT NULL CHECK (sex IN ('male', 'female')),
    birthdate DATE NOT NULL,
    birthplace VARCHAR(255) NOT NULL,
    civil_status VARCHAR(20),
    age INTEGER GENERATED ALWAYS AS (
        DATE_PART('year', AGE(CURRENT_DATE, birthdate))
    ) STORED,
    
    -- Contact Information
    contact_number VARCHAR(20) NOT NULL,
    email VARCHAR(255),
    
    -- Address
    province VARCHAR(100) NOT NULL DEFAULT 'Oriental Mindoro',
    municipality VARCHAR(100) NOT NULL,
    barangay VARCHAR(100) NOT NULL,
    street VARCHAR(255),
    full_address TEXT GENERATED ALWAYS AS (
        CONCAT_WS(', ', 
            NULLIF(street, ''),
            barangay,
            municipality,
            province
        )
    ) STORED,
    
    -- Education
    educational_attainment VARCHAR(100) NOT NULL,
    course VARCHAR(200),
    year_graduated INTEGER,
    
    -- Classification & Status
    classification VARCHAR(100) NOT NULL,
    disability VARCHAR(255),
    employment_status VARCHAR(50),
    
    -- Photo
    photo_url TEXT,
    
    -- Metadata
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id),
    
    -- Full-text search
    search_vector TSVECTOR GENERATED ALWAYS AS (
        to_tsvector('english', 
            COALESCE(first_name, '') || ' ' || 
            COALESCE(last_name, '') || ' ' ||
            COALESCE(middle_name, '')
        )
    ) STORED,
    
    -- Constraints
    CONSTRAINT valid_birthdate CHECK (birthdate <= CURRENT_DATE),
    CONSTRAINT valid_year_graduated CHECK (year_graduated IS NULL OR year_graduated <= EXTRACT(YEAR FROM CURRENT_DATE))
);

-- Indexes for trainees
CREATE INDEX idx_trainees_name ON public.trainees(last_name, first_name);
CREATE INDEX idx_trainees_municipality ON public.trainees(municipality);
CREATE INDEX idx_trainees_classification ON public.trainees(classification);
CREATE INDEX idx_trainees_search ON public.trainees USING GIN(search_vector);
CREATE INDEX idx_trainees_created_at ON public.trainees(created_at DESC);

-- Comments
COMMENT ON TABLE public.trainees IS 'Main table storing trainee information';
COMMENT ON COLUMN public.trainees.search_vector IS 'Full-text search index for names';

-- =====================================================
-- 2. PROGRAMS TABLE
-- =====================================================
CREATE TABLE public.programs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Program Details
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    description TEXT,
    
    -- Duration
    duration VARCHAR(50),
    duration_days INTEGER,
    
    -- Schedule
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    schedule TEXT,
    
    -- Capacity
    slots INTEGER NOT NULL DEFAULT 0,
    enrolled INTEGER NOT NULL DEFAULT 0,
    
    -- Status
    status VARCHAR(20) NOT NULL DEFAULT 'upcoming' 
        CHECK (status IN ('upcoming', 'ongoing', 'completed')),
    auto_update_status BOOLEAN DEFAULT TRUE,
    
    -- Additional Info
    instructor VARCHAR(255),
    requirements TEXT,
    image_url TEXT,
    
    -- Metadata
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id),
    
    -- Constraints
    CONSTRAINT valid_dates CHECK (end_date >= start_date),
    CONSTRAINT valid_enrollment CHECK (enrolled <= slots),
    CONSTRAINT valid_slots CHECK (slots >= 0)
);

-- Indexes for programs
CREATE INDEX idx_programs_status ON public.programs(status);
CREATE INDEX idx_programs_category ON public.programs(category);
CREATE INDEX idx_programs_dates ON public.programs(start_date, end_date);
CREATE INDEX idx_programs_name ON public.programs(name);

-- Comments
COMMENT ON TABLE public.programs IS 'Training programs offered by BMDC';
COMMENT ON COLUMN public.programs.auto_update_status IS 'Automatically update status based on dates';

-- =====================================================
-- 3. TRAININGS TABLE (Trainee-Program Relationship)
-- =====================================================
CREATE TABLE public.trainings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Relationships
    trainee_id UUID NOT NULL REFERENCES public.trainees(id) ON DELETE CASCADE,
    program_id UUID REFERENCES public.programs(id) ON DELETE SET NULL,
    program_name VARCHAR(255) NOT NULL, -- Denormalized for historical data
    
    -- Status & Dates
    status VARCHAR(20) NOT NULL DEFAULT 'active' 
        CHECK (status IN ('active', 'completed', 'dropped')),
    date_enrolled DATE NOT NULL DEFAULT CURRENT_DATE,
    date_completed DATE,
    
    -- Additional
    notes TEXT,
    
    -- Metadata
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT valid_completion CHECK (
        date_completed IS NULL OR date_completed >= date_enrolled
    )
);

-- Indexes for trainings
CREATE INDEX idx_trainings_trainee ON public.trainings(trainee_id);
CREATE INDEX idx_trainings_program ON public.trainings(program_id);
CREATE INDEX idx_trainings_status ON public.trainings(status);
CREATE INDEX idx_trainings_dates ON public.trainings(date_enrolled, date_completed);

-- Comments
COMMENT ON TABLE public.trainings IS 'Junction table linking trainees to programs';

-- =====================================================
-- 4. ITEMS TABLE (Inventory)
-- =====================================================
CREATE TABLE public.items (
    id SERIAL PRIMARY KEY,
    
    -- Item Details
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    description TEXT,
    
    -- Quantity
    quantity INTEGER NOT NULL DEFAULT 0,
    available INTEGER NOT NULL DEFAULT 0,
    
    -- Location & Tracking
    location VARCHAR(255) NOT NULL,
    serial_number VARCHAR(100) UNIQUE,
    
    -- Condition
    condition VARCHAR(20) CHECK (condition IN ('excellent', 'good', 'fair', 'poor')),
    purchase_date DATE,
    purchase_price DECIMAL(10, 2),
    
    -- Media
    photo_url TEXT,
    
    -- Metadata
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id),
    
    -- Constraints
    CONSTRAINT valid_quantity CHECK (quantity >= 0),
    CONSTRAINT valid_available CHECK (available >= 0 AND available <= quantity)
);

-- Indexes for items
CREATE INDEX idx_items_category ON public.items(category);
CREATE INDEX idx_items_name ON public.items(name);
CREATE INDEX idx_items_available ON public.items(available);
CREATE INDEX idx_items_serial ON public.items(serial_number) WHERE serial_number IS NOT NULL;

-- Comments
COMMENT ON TABLE public.items IS 'Inventory items available for lending';

-- =====================================================
-- 5. LENDINGS TABLE
-- =====================================================
CREATE TABLE public.lendings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Relationships
    trainee_id UUID NOT NULL REFERENCES public.trainees(id),
    item_id INTEGER NOT NULL REFERENCES public.items(id),
    
    -- Dates
    date_borrowed DATE NOT NULL DEFAULT CURRENT_DATE,
    due_date DATE NOT NULL,
    date_returned DATE,
    
    -- Status
    status VARCHAR(20) NOT NULL DEFAULT 'active' 
        CHECK (status IN ('active', 'returned', 'overdue')),
    
    -- Additional
    purpose TEXT,
    notes TEXT,
    
    -- Metadata
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id),
    
    -- Constraints
    CONSTRAINT valid_due_date CHECK (due_date >= date_borrowed),
    CONSTRAINT valid_return_date CHECK (
        date_returned IS NULL OR date_returned >= date_borrowed
    )
);

-- Indexes for lendings
CREATE INDEX idx_lendings_trainee ON public.lendings(trainee_id);
CREATE INDEX idx_lendings_item ON public.lendings(item_id);
CREATE INDEX idx_lendings_status ON public.lendings(status);
CREATE INDEX idx_lendings_dates ON public.lendings(date_borrowed, due_date, date_returned);
CREATE INDEX idx_lendings_active ON public.lendings(status) WHERE status = 'active';

-- Comments
COMMENT ON TABLE public.lendings IS 'Record of item lendings to trainees';

-- =====================================================
-- 6. ACTIVITY LOGS TABLE
-- =====================================================
CREATE TABLE public.activity_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Timestamp
    timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    -- Action Details
    action VARCHAR(20) NOT NULL 
        CHECK (action IN ('create', 'update', 'delete', 'view', 'search', 'filter', 'export', 'login', 'logout', 'scan', 'upload', 'download')),
    module VARCHAR(50) NOT NULL 
        CHECK (module IN ('trainees', 'items', 'programs', 'lendings', 'auth', 'cms', 'reports', 'settings', 'account', 'dashboard')),
    
    -- User Info
    user_id UUID REFERENCES auth.users(id),
    user_name VARCHAR(255) NOT NULL,
    user_role VARCHAR(50),
    
    -- Details
    details TEXT NOT NULL,
    metadata JSONB,
    
    -- IP & Browser (optional)
    ip_address INET,
    user_agent TEXT
);

-- Indexes for activity logs (optimized for querying)
CREATE INDEX idx_activity_logs_timestamp ON public.activity_logs(timestamp DESC);
CREATE INDEX idx_activity_logs_user ON public.activity_logs(user_id);
CREATE INDEX idx_activity_logs_action ON public.activity_logs(action);
CREATE INDEX idx_activity_logs_module ON public.activity_logs(module);
CREATE INDEX idx_activity_logs_metadata ON public.activity_logs USING GIN(metadata);

-- Partition by month for better performance (optional, for large datasets)
-- CREATE TABLE activity_logs_2024_01 PARTITION OF activity_logs
--     FOR VALUES FROM ('2024-01-01') TO ('2024-02-01');

-- Comments
COMMENT ON TABLE public.activity_logs IS 'Audit trail of all system activities';

-- =====================================================
-- 7. USER PROFILES TABLE
-- =====================================================
CREATE TABLE public.user_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    
    -- Profile Info
    username VARCHAR(50) UNIQUE NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    
    -- Role
    role VARCHAR(50) NOT NULL DEFAULT 'viewer' 
        CHECK (role IN ('admin', 'staff-trainees', 'staff-inventory', 'viewer')),
    
    -- Contact
    email VARCHAR(255),
    contact_number VARCHAR(20),
    
    -- Avatar
    avatar_url TEXT,
    
    -- Metadata
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_login_at TIMESTAMPTZ
);

-- Indexes for user profiles
CREATE INDEX idx_user_profiles_role ON public.user_profiles(role);
CREATE INDEX idx_user_profiles_username ON public.user_profiles(username);

-- Comments
COMMENT ON TABLE public.user_profiles IS 'Extended user profile information';

-- =====================================================
-- 8. CMS CONTENT TABLE
-- =====================================================
CREATE TABLE public.cms_content (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Section identifier
    section VARCHAR(50) UNIQUE NOT NULL,
    
    -- Content (flexible JSON structure)
    content JSONB NOT NULL DEFAULT '{}'::jsonb,
    
    -- Metadata
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_by UUID REFERENCES auth.users(id)
);

-- Insert default CMS sections
INSERT INTO public.cms_content (section, content) VALUES
('hero', '{
    "title": "Welcome to BMDC",
    "subtitle": "Bongabong Manpower Development Center",
    "description": "Empowering communities through quality training and development programs.",
    "ctaText": "Get Started",
    "ctaLink": "/dashboard"
}'::jsonb),
('about', '{
    "title": "About Us",
    "description": "BMDC is committed to providing quality training programs to help individuals develop their skills and achieve their career goals."
}'::jsonb),
('contact', '{
    "email": "info@bmdc.edu.ph",
    "phone": "+63 912 345 6789",
    "address": "Bongabong, Oriental Mindoro, Philippines"
}'::jsonb);

-- Comments
COMMENT ON TABLE public.cms_content IS 'CMS content for website customization';

-- =====================================================
-- TRIGGERS & FUNCTIONS
-- =====================================================

-- Function: Update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at trigger to all tables
CREATE TRIGGER update_trainees_updated_at
    BEFORE UPDATE ON public.trainees
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_programs_updated_at
    BEFORE UPDATE ON public.programs
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_trainings_updated_at
    BEFORE UPDATE ON public.trainings
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_items_updated_at
    BEFORE UPDATE ON public.items
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_lendings_updated_at
    BEFORE UPDATE ON public.lendings
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_user_profiles_updated_at
    BEFORE UPDATE ON public.user_profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_cms_content_updated_at
    BEFORE UPDATE ON public.cms_content
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- Function: Auto-update program status based on dates
CREATE OR REPLACE FUNCTION public.auto_update_program_status()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.auto_update_status THEN
        IF CURRENT_DATE < NEW.start_date THEN
            NEW.status := 'upcoming';
        ELSIF CURRENT_DATE >= NEW.start_date AND CURRENT_DATE <= NEW.end_date THEN
            NEW.status := 'ongoing';
        ELSE
            NEW.status := 'completed';
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_auto_update_program_status
    BEFORE INSERT OR UPDATE ON public.programs
    FOR EACH ROW
    EXECUTE FUNCTION public.auto_update_program_status();

-- Function: Update item availability on lending
CREATE OR REPLACE FUNCTION public.update_item_availability()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        -- Decrease available quantity when lending created
        UPDATE public.items
        SET available = available - 1
        WHERE id = NEW.item_id AND available > 0;
        
        IF NOT FOUND THEN
            RAISE EXCEPTION 'Item % is not available for lending', NEW.item_id;
        END IF;
        
    ELSIF TG_OP = 'UPDATE' THEN
        -- Increase available quantity when item returned
        IF OLD.status = 'active' AND NEW.status = 'returned' THEN
            UPDATE public.items
            SET available = available + 1
            WHERE id = NEW.item_id;
        END IF;
        
    ELSIF TG_OP = 'DELETE' THEN
        -- Restore availability if active lending deleted
        IF OLD.status = 'active' THEN
            UPDATE public.items
            SET available = available + 1
            WHERE id = OLD.item_id;
        END IF;
        RETURN OLD;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_item_availability
    AFTER INSERT OR UPDATE OR DELETE ON public.lendings
    FOR EACH ROW
    EXECUTE FUNCTION public.update_item_availability();

-- Function: Auto-update lending status (overdue)
CREATE OR REPLACE FUNCTION public.auto_update_lending_status()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status = 'active' AND NEW.due_date < CURRENT_DATE THEN
        NEW.status := 'overdue';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_auto_update_lending_status
    BEFORE INSERT OR UPDATE ON public.lendings
    FOR EACH ROW
    EXECUTE FUNCTION public.auto_update_lending_status();

-- Function: Log activity automatically
CREATE OR REPLACE FUNCTION public.log_activity()
RETURNS TRIGGER AS $$
DECLARE
    v_action VARCHAR(20);
    v_details TEXT;
    v_user_name VARCHAR(255);
BEGIN
    -- Determine action type
    IF TG_OP = 'INSERT' THEN
        v_action := 'create';
    ELSIF TG_OP = 'UPDATE' THEN
        v_action := 'update';
    ELSIF TG_OP = 'DELETE' THEN
        v_action := 'delete';
    END IF;
    
    -- Get user name
    SELECT full_name INTO v_user_name
    FROM public.user_profiles
    WHERE id = auth.uid();
    
    -- Create log entry
    IF TG_TABLE_NAME = 'trainees' THEN
        v_details := format('%s trainee: %s %s', 
            v_action, 
            COALESCE(NEW.first_name, OLD.first_name),
            COALESCE(NEW.last_name, OLD.last_name)
        );
        
        INSERT INTO public.activity_logs (action, module, user_id, user_name, details, metadata)
        VALUES (
            v_action,
            'trainees',
            auth.uid(),
            COALESCE(v_user_name, 'System'),
            v_details,
            jsonb_build_object('trainee_id', COALESCE(NEW.id, OLD.id))
        );
    END IF;
    
    -- Similar logic for other tables...
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Apply activity logging to trainees
CREATE TRIGGER trigger_log_trainee_activity
    AFTER INSERT OR UPDATE OR DELETE ON public.trainees
    FOR EACH ROW
    EXECUTE FUNCTION public.log_activity();

-- =====================================================
-- ROW LEVEL SECURITY (RLS)
-- =====================================================

-- Enable RLS on all tables
ALTER TABLE public.trainees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trainings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lendings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cms_content ENABLE ROW LEVEL SECURITY;

-- Helper function to get user role
CREATE OR REPLACE FUNCTION public.get_user_role()
RETURNS VARCHAR AS $$
    SELECT role FROM public.user_profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER;

-- TRAINEES POLICIES
CREATE POLICY "Admins can do everything with trainees"
    ON public.trainees FOR ALL
    USING (public.get_user_role() = 'admin');

CREATE POLICY "Staff can view and modify trainees"
    ON public.trainees FOR ALL
    USING (public.get_user_role() IN ('admin', 'staff-trainees'))
    WITH CHECK (public.get_user_role() IN ('admin', 'staff-trainees'));

CREATE POLICY "Viewers can only read trainees"
    ON public.trainees FOR SELECT
    USING (public.get_user_role() IN ('admin', 'staff-trainees', 'staff-inventory', 'viewer'));

-- PROGRAMS POLICIES
CREATE POLICY "Admins and trainee staff can manage programs"
    ON public.programs FOR ALL
    USING (public.get_user_role() IN ('admin', 'staff-trainees'));

CREATE POLICY "Everyone can view programs"
    ON public.programs FOR SELECT
    USING (true);

-- ITEMS POLICIES
CREATE POLICY "Admins and inventory staff can manage items"
    ON public.items FOR ALL
    USING (public.get_user_role() IN ('admin', 'staff-inventory'));

CREATE POLICY "Everyone can view items"
    ON public.items FOR SELECT
    USING (true);

-- LENDINGS POLICIES
CREATE POLICY "Admins and staff can manage lendings"
    ON public.lendings FOR ALL
    USING (public.get_user_role() IN ('admin', 'staff-inventory', 'staff-trainees'));

CREATE POLICY "Everyone can view lendings"
    ON public.lendings FOR SELECT
    USING (true);

-- ACTIVITY LOGS POLICIES
CREATE POLICY "Everyone can insert activity logs"
    ON public.activity_logs FOR INSERT
    WITH CHECK (true);

CREATE POLICY "Everyone can view activity logs"
    ON public.activity_logs FOR SELECT
    USING (true);

CREATE POLICY "Only admins can delete activity logs"
    ON public.activity_logs FOR DELETE
    USING (public.get_user_role() = 'admin');

-- USER PROFILES POLICIES
CREATE POLICY "Users can view their own profile"
    ON public.user_profiles FOR SELECT
    USING (auth.uid() = id);

CREATE POLICY "Admins can view all profiles"
    ON public.user_profiles FOR SELECT
    USING (public.get_user_role() = 'admin');

CREATE POLICY "Admins can manage all profiles"
    ON public.user_profiles FOR ALL
    USING (public.get_user_role() = 'admin');

-- CMS POLICIES
CREATE POLICY "Everyone can view CMS content"
    ON public.cms_content FOR SELECT
    USING (true);

CREATE POLICY "Only admins can modify CMS content"
    ON public.cms_content FOR ALL
    USING (public.get_user_role() = 'admin');

-- =====================================================
-- STORAGE BUCKETS
-- =====================================================

-- Create storage buckets for file uploads
INSERT INTO storage.buckets (id, name, public)
VALUES 
    ('trainee-photos', 'trainee-photos', true),
    ('item-photos', 'item-photos', true),
    ('program-images', 'program-images', true);

-- Storage policies
CREATE POLICY "Anyone can view photos"
    ON storage.objects FOR SELECT
    USING (bucket_id IN ('trainee-photos', 'item-photos', 'program-images'));

CREATE POLICY "Authenticated users can upload photos"
    ON storage.objects FOR INSERT
    WITH CHECK (
        bucket_id IN ('trainee-photos', 'item-photos', 'program-images')
        AND auth.role() = 'authenticated'
    );

CREATE POLICY "Users can update their uploads"
    ON storage.objects FOR UPDATE
    USING (auth.uid() = owner);

CREATE POLICY "Users can delete their uploads"
    ON storage.objects FOR DELETE
    USING (auth.uid() = owner);

-- =====================================================
-- UTILITY FUNCTIONS
-- =====================================================

-- Function: Get trainee statistics
CREATE OR REPLACE FUNCTION public.get_trainee_stats()
RETURNS JSON AS $$
DECLARE
    result JSON;
BEGIN
    SELECT json_build_object(
        'total', COUNT(*),
        'active', COUNT(*) FILTER (WHERE EXISTS (
            SELECT 1 FROM public.trainings
            WHERE trainee_id = trainees.id AND status = 'active'
        )),
        'completed', COUNT(*) FILTER (WHERE EXISTS (
            SELECT 1 FROM public.trainings
            WHERE trainee_id = trainees.id AND status = 'completed'
        )),
        'by_classification', (
            SELECT json_object_agg(classification, count)
            FROM (
                SELECT classification, COUNT(*) as count
                FROM public.trainees
                GROUP BY classification
            ) sub
        ),
        'by_municipality', (
            SELECT json_object_agg(municipality, count)
            FROM (
                SELECT municipality, COUNT(*) as count
                FROM public.trainees
                GROUP BY municipality
            ) sub
        )
    ) INTO result
    FROM public.trainees;
    
    RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function: Get inventory statistics
CREATE OR REPLACE FUNCTION public.get_inventory_stats()
RETURNS JSON AS $$
DECLARE
    result JSON;
BEGIN
    SELECT json_build_object(
        'total_items', COUNT(*),
        'total_quantity', SUM(quantity),
        'total_available', SUM(available),
        'by_category', (
            SELECT json_object_agg(category, stats)
            FROM (
                SELECT 
                    category,
                    json_build_object(
                        'count', COUNT(*),
                        'quantity', SUM(quantity),
                        'available', SUM(available)
                    ) as stats
                FROM public.items
                GROUP BY category
            ) sub
        )
    ) INTO result
    FROM public.items;
    
    RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function: Get dashboard statistics
CREATE OR REPLACE FUNCTION public.get_dashboard_stats()
RETURNS JSON AS $$
BEGIN
    RETURN json_build_object(
        'trainees', public.get_trainee_stats(),
        'inventory', public.get_inventory_stats(),
        'active_lendings', (
            SELECT COUNT(*) FROM public.lendings WHERE status = 'active'
        ),
        'overdue_lendings', (
            SELECT COUNT(*) FROM public.lendings WHERE status = 'overdue'
        ),
        'active_programs', (
            SELECT COUNT(*) FROM public.programs WHERE status = 'ongoing'
        ),
        'upcoming_programs', (
            SELECT COUNT(*) FROM public.programs WHERE status = 'upcoming'
        )
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- SCHEDULED JOBS (requires pg_cron extension)
-- =====================================================

-- Note: pg_cron is available on Supabase Pro plan
-- For free tier, use Supabase Edge Functions instead

-- Daily job to update program statuses
-- SELECT cron.schedule(
--     'update-program-statuses',
--     '0 0 * * *',
--     $$
--     UPDATE public.programs
--     SET status = CASE
--         WHEN CURRENT_DATE < start_date THEN 'upcoming'
--         WHEN CURRENT_DATE BETWEEN start_date AND end_date THEN 'ongoing'
--         ELSE 'completed'
--     END
--     WHERE auto_update_status = TRUE;
--     $$
-- );

-- Daily job to update lending statuses
-- SELECT cron.schedule(
--     'update-lending-statuses',
--     '0 1 * * *',
--     $$
--     UPDATE public.lendings
--     SET status = 'overdue'
--     WHERE status = 'active' AND due_date < CURRENT_DATE;
--     $$
-- );

-- =====================================================
-- INITIAL DATA SEEDING
-- =====================================================

-- Note: Run this after setting up authentication

-- Example: Insert test data (optional)
-- INSERT INTO public.trainees (first_name, last_name, sex, birthdate, birthplace, contact_number, municipality, barangay, educational_attainment, classification)
-- VALUES ('Juan', 'Dela Cruz', 'male', '2000-01-15', 'Manila', '09123456789', 'Bongabong', 'Poblacion', 'College Graduate', 'Student');

-- =====================================================
-- GRANTS (Ensure proper permissions)
-- =====================================================

-- Grant usage on schemas
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT USAGE ON SCHEMA storage TO anon, authenticated;

-- Grant access to tables
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon;

-- Grant access to sequences
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- Grant execute on functions
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO authenticated, anon;

-- =====================================================
-- INDEXES FOR PERFORMANCE
-- =====================================================

-- Additional composite indexes for common queries

-- Trainees by municipality and classification
CREATE INDEX idx_trainees_municipality_classification 
    ON public.trainees(municipality, classification);

-- Active lendings by trainee
CREATE INDEX idx_active_lendings_trainee 
    ON public.lendings(trainee_id) WHERE status = 'active';

-- Programs by status and dates
CREATE INDEX idx_programs_status_dates 
    ON public.programs(status, start_date, end_date);

-- Activity logs by timestamp and module
CREATE INDEX idx_activity_logs_timestamp_module 
    ON public.activity_logs(timestamp DESC, module);

-- =====================================================
-- COMPLETION
-- =====================================================

-- Analyze tables for query optimization
ANALYZE public.trainees;
ANALYZE public.programs;
ANALYZE public.trainings;
ANALYZE public.items;
ANALYZE public.lendings;
ANALYZE public.activity_logs;
ANALYZE public.user_profiles;
ANALYZE public.cms_content;

-- Verify installation
SELECT 
    schemaname,
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;

-- Success message
DO $$
BEGIN
    RAISE NOTICE '✅ BMDC Database Schema created successfully!';
    RAISE NOTICE '📊 Tables created: 8';
    RAISE NOTICE '🔐 Row Level Security enabled';
    RAISE NOTICE '⚡ Triggers and functions installed';
    RAISE NOTICE '📦 Storage buckets configured';
    RAISE NOTICE '🎉 Database is ready to use!';
END $$;
```

### **Step 3: Execute the Schema**

```bash
1. Select all the SQL code above
2. Paste into Supabase SQL Editor
3. Click "Run" button
4. Wait for execution (should take 10-30 seconds)
5. Check for any errors in the output panel
6. If successful, you should see success messages
```

### **Step 4: Verify Schema Creation**

```sql
-- Run this query to verify tables
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;

-- Expected output:
-- activity_logs
-- cms_content
-- items
-- lendings
-- programs
-- trainees
-- trainings
-- user_profiles
```

---

## 💻 Backend Logic Implementation

Now let's create the API layer that connects your React frontend to Supabase.

### **Directory Structure**

```
src/
├── lib/
│   ├── supabase.ts              # Supabase client
│   └── database.types.ts        # TypeScript types (auto-generated)
├── api/
│   ├── trainees.ts              # Trainee CRUD operations
│   ├── programs.ts              # Program CRUD operations
│   ├── items.ts                 # Item CRUD operations
│   ├── lendings.ts              # Lending CRUD operations
│   ├── auth.ts                  # Authentication
│   ├── activity-logs.ts         # Activity logging
│   └── cms.ts                   # CMS operations
├── hooks/
│   ├── useTrainees.ts           # Trainee React hooks
│   ├── usePrograms.ts           # Program React hooks
│   ├── useItems.ts              # Item React hooks
│   ├── useLendings.ts           # Lending React hooks
│   └── useRealtime.ts           # Real-time subscriptions
└── types/
    └── index.ts                 # Shared TypeScript types
```

### **Step 1: Generate TypeScript Types**

```bash
# Install Supabase CLI
npm install supabase --save-dev

# Login to Supabase
npx supabase login

# Link to your project
npx supabase link --project-ref your-project-ref

# Generate types
npx supabase gen types typescript --linked > src/lib/database.types.ts
```

This creates type-safe interfaces for all your database tables!

### **Step 2: Create Shared Types**

```typescript
// src/types/index.ts

export interface Trainee {
  id: string;
  firstName: string;
  lastName: string;
  middleName?: string;
  suffix?: string;
  sex: 'male' | 'female';
  birthdate: string;
  birthplace: string;
  civilStatus?: string;
  age?: number;
  contactNumber: string;
  email?: string;
  province: string;
  municipality: string;
  barangay: string;
  street?: string;
  fullAddress?: string;
  educationalAttainment: string;
  course?: string;
  yearGraduated?: number;
  classification: string;
  disability?: string;
  employmentStatus?: string;
  photoUrl?: string;
  trainings?: Training[];
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
}

export interface Training {
  id?: string;
  traineeId?: string;
  programId?: string;
  programName: string;
  status: 'active' | 'completed' | 'dropped';
  dateEnrolled: string;
  dateCompleted?: string;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Program {
  id: string;
  name: string;
  category: string;
  description?: string;
  duration?: string;
  durationDays?: number;
  startDate: string;
  endDate: string;
  schedule?: string;
  slots: number;
  enrolled: number;
  status: 'upcoming' | 'ongoing' | 'completed';
  autoUpdateStatus: boolean;
  instructor?: string;
  requirements?: string;
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
}

export interface Item {
  id: number;
  name: string;
  category: string;
  description?: string;
  quantity: number;
  available: number;
  location: string;
  serialNumber?: string;
  condition?: 'excellent' | 'good' | 'fair' | 'poor';
  purchaseDate?: string;
  purchasePrice?: number;
  photoUrl?: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
}

export interface Lending {
  id: string;
  traineeId: string;
  itemId: number;
  dateBorrowed: string;
  dueDate: string;
  dateReturned?: string;
  status: 'active' | 'returned' | 'overdue';
  purpose?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  // Joined data
  trainee?: Trainee;
  item?: Item;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  action: 'create' | 'update' | 'delete' | 'view' | 'search' | 'filter' | 'export' | 'login' | 'logout' | 'scan' | 'upload' | 'download';
  module: 'trainees' | 'items' | 'programs' | 'lendings' | 'auth' | 'cms' | 'reports' | 'settings' | 'account' | 'dashboard';
  userId?: string;
  userName: string;
  userRole?: string;
  details: string;
  metadata?: any;
  ipAddress?: string;
  userAgent?: string;
}

export interface UserProfile {
  id: string;
  username: string;
  fullName: string;
  role: 'admin' | 'staff-trainees' | 'staff-inventory' | 'viewer';
  email?: string;
  contactNumber?: string;
  avatarUrl?: string;
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string;
}

export interface CMSContent {
  id: string;
  section: string;
  content: any;
  updatedAt: string;
  updatedBy?: string;
}
```

### **Step 3: Create API Layer - Trainees**

```typescript
// src/api/trainees.ts

import { supabase } from '../lib/supabase';
import type { Trainee, Training } from '../types';
import { logActivity } from './activity-logs';

/**
 * Transform database row to Trainee object
 */
function transformTrainee(row: any): Trainee {
  return {
    id: row.id,
    firstName: row.first_name,
    lastName: row.last_name,
    middleName: row.middle_name,
    suffix: row.suffix,
    sex: row.sex,
    birthdate: row.birthdate,
    birthplace: row.birthplace,
    civilStatus: row.civil_status,
    age: row.age,
    contactNumber: row.contact_number,
    email: row.email,
    province: row.province,
    municipality: row.municipality,
    barangay: row.barangay,
    street: row.street,
    fullAddress: row.full_address,
    educationalAttainment: row.educational_attainment,
    course: row.course,
    yearGraduated: row.year_graduated,
    classification: row.classification,
    disability: row.disability,
    employmentStatus: row.employment_status,
    photoUrl: row.photo_url,
    trainings: row.trainings?.map((t: any) => ({
      id: t.id,
      traineeId: t.trainee_id,
      programId: t.program_id,
      programName: t.program_name,
      status: t.status,
      dateEnrolled: t.date_enrolled,
      dateCompleted: t.date_completed,
      notes: t.notes,
      createdAt: t.created_at,
      updatedAt: t.updated_at,
    })) || [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    createdBy: row.created_by,
  };
}

/**
 * Get all trainees with their trainings
 */
export async function getAllTrainees(): Promise<Trainee[]> {
  const { data, error } = await supabase
    .from('trainees')
    .select(`
      *,
      trainings (*)
    `)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching trainees:', error);
    throw new Error(error.message);
  }

  return data.map(transformTrainee);
}

/**
 * Get single trainee by ID
 */
export async function getTraineeById(id: string): Promise<Trainee> {
  const { data, error } = await supabase
    .from('trainees')
    .select(`
      *,
      trainings (*)
    `)
    .eq('id', id)
    .single();

  if (error) {
    console.error('Error fetching trainee:', error);
    throw new Error(error.message);
  }

  return transformTrainee(data);
}

/**
 * Create new trainee
 */
export async function createTrainee(
  traineeData: Omit<Trainee, 'id' | 'createdAt' | 'updatedAt' | 'age' | 'fullAddress' | 'trainings'>,
  trainings: Omit<Training, 'id' | 'traineeId' | 'createdAt' | 'updatedAt'>[]
): Promise<Trainee> {
  // 1. Insert trainee
  const { data: trainee, error: traineeError } = await supabase
    .from('trainees')
    .insert({
      first_name: traineeData.firstName,
      last_name: traineeData.lastName,
      middle_name: traineeData.middleName,
      suffix: traineeData.suffix,
      sex: traineeData.sex,
      birthdate: traineeData.birthdate,
      birthplace: traineeData.birthplace,
      civil_status: traineeData.civilStatus,
      contact_number: traineeData.contactNumber,
      email: traineeData.email,
      province: traineeData.province,
      municipality: traineeData.municipality,
      barangay: traineeData.barangay,
      street: traineeData.street,
      educational_attainment: traineeData.educationalAttainment,
      course: traineeData.course,
      year_graduated: traineeData.yearGraduated,
      classification: traineeData.classification,
      disability: traineeData.disability,
      employment_status: traineeData.employmentStatus,
      photo_url: traineeData.photoUrl,
    })
    .select()
    .single();

  if (traineeError) {
    console.error('Error creating trainee:', traineeError);
    throw new Error(traineeError.message);
  }

  // 2. Insert trainings
  if (trainings.length > 0) {
    const { error: trainingsError } = await supabase
      .from('trainings')
      .insert(
        trainings.map(t => ({
          trainee_id: trainee.id,
          program_id: t.programId,
          program_name: t.programName,
          status: t.status,
          date_enrolled: t.dateEnrolled,
          date_completed: t.dateCompleted,
          notes: t.notes,
        }))
      );

    if (trainingsError) {
      console.error('Error creating trainings:', trainingsError);
      // Rollback: delete the trainee
      await supabase.from('trainees').delete().eq('id', trainee.id);
      throw new Error(trainingsError.message);
    }
  }

  // 3. Log activity (automatically logged via trigger, but can add custom log)
  await logActivity({
    action: 'create',
    module: 'trainees',
    details: `Created trainee: ${traineeData.firstName} ${traineeData.lastName}`,
    metadata: { traineeId: trainee.id },
  });

  // 4. Fetch complete trainee with trainings
  return await getTraineeById(trainee.id);
}

/**
 * Update trainee
 */
export async function updateTrainee(
  id: string,
  traineeData: Partial<Omit<Trainee, 'id' | 'createdAt' | 'updatedAt' | 'age' | 'fullAddress' | 'trainings'>>,
  trainings?: Omit<Training, 'id' | 'traineeId' | 'createdAt' | 'updatedAt'>[]
): Promise<Trainee> {
  // 1. Update trainee
  const { error: traineeError } = await supabase
    .from('trainees')
    .update({
      first_name: traineeData.firstName,
      last_name: traineeData.lastName,
      middle_name: traineeData.middleName,
      suffix: traineeData.suffix,
      sex: traineeData.sex,
      birthdate: traineeData.birthdate,
      birthplace: traineeData.birthplace,
      civil_status: traineeData.civilStatus,
      contact_number: traineeData.contactNumber,
      email: traineeData.email,
      province: traineeData.province,
      municipality: traineeData.municipality,
      barangay: traineeData.barangay,
      street: traineeData.street,
      educational_attainment: traineeData.educationalAttainment,
      course: traineeData.course,
      year_graduated: traineeData.yearGraduated,
      classification: traineeData.classification,
      disability: traineeData.disability,
      employment_status: traineeData.employmentStatus,
      photo_url: traineeData.photoUrl,
    })
    .eq('id', id);

  if (traineeError) {
    console.error('Error updating trainee:', traineeError);
    throw new Error(traineeError.message);
  }

  // 2. Update trainings if provided
  if (trainings !== undefined) {
    // Delete existing trainings
    await supabase.from('trainings').delete().eq('trainee_id', id);

    // Insert new trainings
    if (trainings.length > 0) {
      const { error: trainingsError } = await supabase
        .from('trainings')
        .insert(
          trainings.map(t => ({
            trainee_id: id,
            program_id: t.programId,
            program_name: t.programName,
            status: t.status,
            date_enrolled: t.dateEnrolled,
            date_completed: t.dateCompleted,
            notes: t.notes,
          }))
        );

      if (trainingsError) {
        console.error('Error updating trainings:', trainingsError);
        throw new Error(trainingsError.message);
      }
    }
  }

  // 3. Log activity
  await logActivity({
    action: 'update',
    module: 'trainees',
    details: `Updated trainee: ${traineeData.firstName} ${traineeData.lastName}`,
    metadata: { traineeId: id, changes: traineeData },
  });

  // 4. Fetch updated trainee
  return await getTraineeById(id);
}

/**
 * Delete trainee
 */
export async function deleteTrainee(id: string): Promise<void> {
  // Get trainee info for logging
  const trainee = await getTraineeById(id);

  // Delete (CASCADE will delete trainings automatically)
  const { error } = await supabase
    .from('trainees')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting trainee:', error);
    throw new Error(error.message);
  }

  // Log activity
  await logActivity({
    action: 'delete',
    module: 'trainees',
    details: `Deleted trainee: ${trainee.firstName} ${trainee.lastName}`,
    metadata: { traineeId: id },
  });
}

/**
 * Search trainees
 */
export async function searchTrainees(query: string): Promise<Trainee[]> {
  const { data, error } = await supabase
    .from('trainees')
    .select(`
      *,
      trainings (*)
    `)
    .textSearch('search_vector', query)
    .limit(50);

  if (error) {
    console.error('Error searching trainees:', error);
    throw new Error(error.message);
  }

  // Log search
  await logActivity({
    action: 'search',
    module: 'trainees',
    details: `Searched trainees: "${query}" (${data.length} results)`,
    metadata: { searchQuery: query, resultsCount: data.length },
  });

  return data.map(transformTrainee);
}

/**
 * Filter trainees
 */
export async function filterTrainees(filters: {
  municipality?: string;
  classification?: string;
  status?: 'active' | 'completed' | 'inactive';
}): Promise<Trainee[]> {
  let query = supabase
    .from('trainees')
    .select(`
      *,
      trainings (*)
    `);

  if (filters.municipality) {
    query = query.eq('municipality', filters.municipality);
  }

  if (filters.classification) {
    query = query.eq('classification', filters.classification);
  }

  const { data, error } = await query.order('created_at', { ascending: false });

  if (error) {
    console.error('Error filtering trainees:', error);
    throw new Error(error.message);
  }

  let results = data.map(transformTrainee);

  // Filter by status (requires checking trainings)
  if (filters.status) {
    results = results.filter(trainee => {
      if (filters.status === 'active') {
        return trainee.trainings?.some(t => t.status === 'active');
      } else if (filters.status === 'completed') {
        return trainee.trainings?.every(t => t.status === 'completed');
      } else if (filters.status === 'inactive') {
        return trainee.trainings?.length === 0 || 
               trainee.trainings?.every(t => t.status !== 'active');
      }
      return true;
    });
  }

  // Log filter
  await logActivity({
    action: 'filter',
    module: 'trainees',
    details: `Filtered trainees (${results.length} results)`,
    metadata: { filterCriteria: filters, resultsCount: results.length },
  });

  return results;
}

/**
 * Upload trainee photo
 */
export async function uploadTraineePhoto(
  traineeId: string,
  file: File
): Promise<string> {
  const fileExt = file.name.split('.').pop();
  const fileName = `${traineeId}-${Date.now()}.${fileExt}`;
  const filePath = `${traineeId}/${fileName}`;

  // Upload file
  const { error: uploadError } = await supabase.storage
    .from('trainee-photos')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (uploadError) {
    console.error('Error uploading photo:', uploadError);
    throw new Error(uploadError.message);
  }

  // Get public URL
  const { data } = supabase.storage
    .from('trainee-photos')
    .getPublicUrl(filePath);

  // Update trainee record
  const { error: updateError } = await supabase
    .from('trainees')
    .update({ photo_url: data.publicUrl })
    .eq('id', traineeId);

  if (updateError) {
    console.error('Error updating trainee photo URL:', updateError);
    throw new Error(updateError.message);
  }

  // Log upload
  await logActivity({
    action: 'upload',
    module: 'trainees',
    details: `Uploaded photo for trainee: ${traineeId}`,
    metadata: { traineeId, photoUrl: data.publicUrl },
  });

  return data.publicUrl;
}

/**
 * Get trainee statistics
 */
export async function getTraineeStats() {
  const { data, error } = await supabase
    .rpc('get_trainee_stats');

  if (error) {
    console.error('Error fetching trainee stats:', error);
    throw new Error(error.message);
  }

  return data;
}
```

This is just the beginning! The pattern is similar for all other modules. Would you like me to continue with the complete implementation guide including:

1. Programs API
2. Items API
3. Lendings API
4. Authentication API
5. Activity Logs API
6. React Hooks for data fetching
7. Real-time subscriptions
8. Frontend integration examples
9. Testing strategies
10. Deployment guide

This is a comprehensive backend implementation. Should I continue with the remaining modules?
