# 📋 DATA VALIDATION SYSTEM
## Comprehensive Validation Rules for BMDC

---

## 📖 Table of Contents
1. [Overview](#overview)
2. [Validation Layers](#validation-layers)
3. [Validation Rules](#validation-rules)
4. [Implementation Guide](#implementation-guide)
5. [Error Handling](#error-handling)
6. [Backend Requirements](#backend-requirements)

---

## 🎯 Overview

The BMDC system implements **3-layer validation** to ensure data quality:

```
┌─────────────────────────────────────────┐
│  LAYER 1: Frontend Form Validation     │
│  → Real-time feedback                   │
│  → Prevent invalid submission           │
│  → Best user experience                 │
└──────────────┬──────────────────────────┘
               ↓
┌─────────────────────────────────────────┐
│  LAYER 2: Backend API Validation       │
│  → Server-side enforcement              │
│  → Security validation                  │
│  → Business rules                       │
└──────────────┬──────────────────────────┘
               ↓
┌─────────────────────────────────────────┐
│  LAYER 3: Database Constraints          │
│  → Unique constraints                   │
│  → Foreign key constraints              │
│  → NOT NULL constraints                 │
│  → Check constraints                    │
└─────────────────────────────────────────┘
```

---

## 🛡️ Validation Layers

### **Layer 1: Frontend Validation** ⚡

**Purpose:** Provide immediate feedback to users

**Location:** `/utils/validation.ts`

**Characteristics:**
- ✅ Real-time validation as user types
- ✅ Immediate visual feedback
- ✅ Prevents form submission if invalid
- ✅ Best user experience
- ⚠️ Can be bypassed (not secure)

**Example:**
```typescript
import { validateEmail, validatePhoneNumber } from '@/utils/validation';

// In your form component
const emailError = validateEmail(email);
if (emailError) {
  setErrors({ ...errors, email: emailError });
}
```

---

### **Layer 2: Backend Validation** 🛡️

**Purpose:** Server-side enforcement and security

**Location:** Backend API endpoints

**Characteristics:**
- ✅ Cannot be bypassed
- ✅ Secure validation
- ✅ Business logic enforcement
- ✅ Cross-field validation
- ✅ Database interaction validation

**Example:**
```javascript
// Backend API endpoint
app.post('/api/trainees', async (req, res) => {
  // Validate required fields
  if (!req.body.email) {
    return res.status(400).json({ error: 'Email is required' });
  }
  
  // Validate email format
  if (!isValidEmail(req.body.email)) {
    return res.status(400).json({ error: 'Invalid email format' });
  }
  
  // Check for duplicate email
  const existing = await db.query(
    'SELECT id FROM trainees WHERE email = $1',
    [req.body.email]
  );
  
  if (existing.rows.length > 0) {
    return res.status(400).json({ error: 'Email already exists' });
  }
  
  // Proceed with insert...
});
```

---

### **Layer 3: Database Constraints** 🔒

**Purpose:** Final data integrity enforcement

**Location:** Database schema

**Characteristics:**
- ✅ Enforced at database level
- ✅ Cannot be bypassed even by application
- ✅ Guaranteed data integrity
- ✅ Prevents inconsistent data

**Example:**
```sql
-- Trainees table with constraints
CREATE TABLE trainees (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  first_name VARCHAR(100) NOT NULL CHECK (length(first_name) >= 2),
  last_name VARCHAR(100) NOT NULL CHECK (length(last_name) >= 2),
  email VARCHAR(254) NOT NULL UNIQUE,
  phone VARCHAR(11) NOT NULL CHECK (phone ~ '^09[0-9]{9}$'),
  birthdate DATE NOT NULL CHECK (birthdate <= CURRENT_DATE),
  address TEXT NOT NULL CHECK (length(address) >= 10),
  gender VARCHAR(20) NOT NULL CHECK (gender IN ('Male', 'Female', 'Other')),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Inventory table with constraints
CREATE TABLE inventory (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL CHECK (length(name) >= 3),
  category VARCHAR(50) NOT NULL,
  total_quantity INTEGER NOT NULL CHECK (total_quantity > 0),
  available_quantity INTEGER NOT NULL CHECK (available_quantity >= 0),
  purchase_price DECIMAL(10,2) CHECK (purchase_price >= 0),
  condition VARCHAR(20) NOT NULL CHECK (condition IN ('New', 'Good', 'Fair', 'Broken', 'Lost')),
  created_at TIMESTAMP DEFAULT NOW(),
  CONSTRAINT check_available_lte_total CHECK (available_quantity <= total_quantity)
);

-- Programs table with constraints
CREATE TABLE programs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(100) NOT NULL CHECK (length(title) >= 5),
  description TEXT NOT NULL CHECK (length(description) >= 20),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  capacity INTEGER NOT NULL CHECK (capacity > 0 AND capacity <= 100),
  category VARCHAR(50) NOT NULL,
  status VARCHAR(20) NOT NULL CHECK (status IN ('Draft', 'Active', 'Completed', 'Cancelled')),
  created_at TIMESTAMP DEFAULT NOW(),
  CONSTRAINT check_end_after_start CHECK (end_date > start_date)
);

-- Lendings table with constraints
CREATE TABLE lendings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  trainee_id UUID NOT NULL REFERENCES trainees(id) ON DELETE RESTRICT,
  item_id UUID NOT NULL REFERENCES inventory(id) ON DELETE RESTRICT,
  borrow_date DATE NOT NULL,
  due_date DATE NOT NULL,
  return_date DATE,
  purpose TEXT NOT NULL CHECK (length(purpose) >= 5),
  status VARCHAR(20) NOT NULL CHECK (status IN ('Borrowed', 'Returned', 'Overdue', 'Lost')),
  created_at TIMESTAMP DEFAULT NOW(),
  CONSTRAINT check_due_after_borrow CHECK (due_date > borrow_date),
  CONSTRAINT check_return_after_borrow CHECK (return_date IS NULL OR return_date >= borrow_date)
);
```

---

## 📋 Validation Rules

### **1. TRAINEE VALIDATION**

#### **First Name & Last Name**
```typescript
Rules:
- Required: YES
- Min Length: 2 characters
- Max Length: 100 characters
- Pattern: Letters, spaces, periods, hyphens, apostrophes only
- Example Valid: "Maria", "Juan dela Cruz", "O'Connor"
- Example Invalid: "M", "Maria123", "María@"

Frontend:
validateName(name, 'First name')

Backend:
- Check NOT NULL
- Check length >= 2 and <= 100
- Check pattern: ^[a-zA-Z\s.\-']+$

Database:
first_name VARCHAR(100) NOT NULL CHECK (length(first_name) >= 2)
```

#### **Email**
```typescript
Rules:
- Required: YES
- Format: valid email address
- Max Length: 254 characters
- Must be unique
- Pattern: ^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$
- Example Valid: "maria@gmail.com", "juan.cruz@bmdc.edu.ph"
- Example Invalid: "maria@", "maria.com", "maria @gmail.com"

Frontend:
validateEmail(email)

Backend:
- Check NOT NULL
- Check email format pattern
- Check for duplicate (SELECT WHERE email = ?)
- Lowercase before storing

Database:
email VARCHAR(254) NOT NULL UNIQUE
```

#### **Phone Number**
```typescript
Rules:
- Required: YES
- Format: 11 digits starting with 09
- Pattern: ^09\d{9}$
- Example Valid: "09123456789", "09171234567"
- Example Invalid: "9123456789", "09123456", "091234567890"

Frontend:
validatePhoneNumber(phone)

Backend:
- Check NOT NULL
- Check pattern: ^09[0-9]{9}$
- Store without formatting (11 digits only)

Database:
phone VARCHAR(11) NOT NULL CHECK (phone ~ '^09[0-9]{9}$')
```

#### **Birthdate & Age**
```typescript
Rules:
- Required: YES
- Must be valid date
- Must be in the past
- Calculated age: 15-70 years
- Example Valid: "2000-01-15" (age 25)
- Example Invalid: "2030-01-01" (future), "1940-01-01" (age 85)

Frontend:
validateBirthdate(birthdate)
// Returns: { age: number, error: string | null }

Backend:
- Check NOT NULL
- Check date <= today
- Calculate age: today.year - birth.year
- Check age >= 15 and <= 70

Database:
birthdate DATE NOT NULL CHECK (birthdate <= CURRENT_DATE)
-- Age check in application layer (changes over time)
```

#### **Address**
```typescript
Rules:
- Required: YES
- Min Length: 10 characters
- Max Length: 200 characters
- Example Valid: "Bongabong, Oriental Mindoro"
- Example Invalid: "Bong" (too short)

Frontend:
validateAddress(address)

Backend:
- Check NOT NULL
- Check length >= 10 and <= 200

Database:
address TEXT NOT NULL CHECK (length(address) >= 10)
```

#### **Gender**
```typescript
Rules:
- Required: YES
- Allowed Values: "Male", "Female", "Other"
- Example Valid: "Male", "Female", "Other"
- Example Invalid: "M", "F", "Unknown"

Frontend:
if (!['Male', 'Female', 'Other'].includes(gender)) { error }

Backend:
- Check NOT NULL
- Check IN ('Male', 'Female', 'Other')

Database:
gender VARCHAR(20) NOT NULL CHECK (gender IN ('Male', 'Female', 'Other'))
```

---

### **2. INVENTORY VALIDATION**

#### **Item Name**
```typescript
Rules:
- Required: YES
- Min Length: 3 characters
- Max Length: 100 characters
- Example Valid: "Laptop Dell XPS 15", "Projector Epson EB-X41"
- Example Invalid: "PC", ""

Frontend:
validateLength(name, 3, 100, 'Item name')

Backend:
- Check NOT NULL
- Check length >= 3 and <= 100

Database:
name VARCHAR(100) NOT NULL CHECK (length(name) >= 3)
```

#### **Category**
```typescript
Rules:
- Required: YES
- Predefined categories:
  * Electronics
  * Tools
  * Equipment
  * Furniture
  * Supplies
  * Other

Frontend:
if (isEmpty(category)) { error }

Backend:
- Check NOT NULL
- Optionally check against allowed categories

Database:
category VARCHAR(50) NOT NULL
```

#### **Quantity**
```typescript
Rules:
- Required: YES
- Type: Positive integer
- Min: 1
- Max: 10,000
- Example Valid: 1, 10, 100
- Example Invalid: 0, -5, 1.5, 10001

Frontend:
validateQuantity(quantity)

Backend:
- Check NOT NULL
- Check integer
- Check > 0 and <= 10000

Database:
total_quantity INTEGER NOT NULL CHECK (total_quantity > 0)
available_quantity INTEGER NOT NULL CHECK (available_quantity >= 0)
CONSTRAINT check_available_lte_total CHECK (available_quantity <= total_quantity)
```

#### **Available Quantity (Auto-Calculated)**
```typescript
Rules:
- Calculated: available = total - borrowed
- Cannot be manually set
- Must be >= 0
- Must be <= total_quantity

Backend (CRITICAL):
-- Always calculate, never trust input
UPDATE inventory 
SET available_quantity = total_quantity - (
  SELECT COUNT(*) FROM lendings 
  WHERE item_id = inventory.id AND status = 'Borrowed'
)
WHERE id = $1;

Database:
available_quantity INTEGER NOT NULL CHECK (available_quantity >= 0)
CONSTRAINT check_available_lte_total CHECK (available_quantity <= total_quantity)
```

#### **Serial Number**
```typescript
Rules:
- Required: NO (optional)
- Pattern: Letters, numbers, hyphens only
- Example Valid: "DELL-2024-12345", "ABC123"
- Example Invalid: "DELL@2024", "Serial #123"

Frontend:
validateSerialNumber(serial)  // Only if provided

Backend:
- If provided, check pattern: ^[A-Z0-9\-]+$
- Optionally check for uniqueness

Database:
serial_number VARCHAR(50) UNIQUE
```

#### **Purchase Price**
```typescript
Rules:
- Required: NO (optional)
- Type: Decimal (up to 2 decimal places)
- Min: 0
- Max: 10,000,000
- Example Valid: 25000.00, 1500.50, 0
- Example Invalid: -100, 15000000

Frontend:
validateMonetaryValue(price, 'Purchase price')

Backend:
- If provided, check >= 0 and <= 10000000
- Round to 2 decimal places

Database:
purchase_price DECIMAL(10,2) CHECK (purchase_price >= 0)
```

#### **Condition**
```typescript
Rules:
- Required: YES
- Allowed Values: "New", "Good", "Fair", "Broken", "Lost"
- Example Valid: "Good", "Broken"
- Example Invalid: "Okay", "Damaged"

Frontend:
if (!['New', 'Good', 'Fair', 'Broken', 'Lost'].includes(condition)) { error }

Backend:
- Check NOT NULL
- Check IN allowed values

Database:
condition VARCHAR(20) NOT NULL CHECK (condition IN ('New', 'Good', 'Fair', 'Broken', 'Lost'))
```

#### **Status Logic**
```typescript
Business Rules (Backend):
- If condition = 'Broken' OR 'Lost' → status MUST be 'Unavailable'
- If available_quantity = 0 → status SHOULD be 'Unavailable'
- If available_quantity > 0 AND condition IN ('New', 'Good', 'Fair') → status can be 'Available'

Backend:
-- Trigger to auto-update status
CREATE OR REPLACE FUNCTION update_inventory_status()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.condition IN ('Broken', 'Lost') THEN
    NEW.status = 'Unavailable';
  ELSIF NEW.available_quantity = 0 THEN
    NEW.status = 'Unavailable';
  ELSIF NEW.available_quantity > 0 AND NEW.condition IN ('New', 'Good', 'Fair') THEN
    NEW.status = 'Available';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER inventory_status_update
  BEFORE INSERT OR UPDATE ON inventory
  FOR EACH ROW
  EXECUTE FUNCTION update_inventory_status();
```

---

### **3. PROGRAM VALIDATION**

#### **Title**
```typescript
Rules:
- Required: YES
- Min Length: 5 characters
- Max Length: 100 characters
- Example Valid: "Web Development Bootcamp", "Culinary Arts Training"
- Example Invalid: "Web", ""

Frontend:
validateProgramTitle(title)

Backend:
- Check NOT NULL
- Check length >= 5 and <= 100

Database:
title VARCHAR(100) NOT NULL CHECK (length(title) >= 5)
```

#### **Description**
```typescript
Rules:
- Required: YES
- Min Length: 20 characters
- Max Length: 1,000 characters
- Example Valid: "Comprehensive 3-month training program..."
- Example Invalid: "Training program" (too short)

Frontend:
validateProgramDescription(description)

Backend:
- Check NOT NULL
- Check length >= 20 and <= 1000

Database:
description TEXT NOT NULL CHECK (length(description) >= 20)
```

#### **Start Date & End Date**
```typescript
Rules:
- Both Required: YES
- Start Date: Can be today or future
- End Date: Must be after Start Date
- Max Duration: 365 days
- Example Valid: Start: 2025-06-01, End: 2025-08-01
- Example Invalid: End before Start, Duration > 365 days

Frontend:
validateDateRange(startDate, endDate)

Backend:
- Check both NOT NULL
- Check endDate > startDate
- Calculate duration: (end - start) in days
- Check duration <= 365

Database:
start_date DATE NOT NULL
end_date DATE NOT NULL
CONSTRAINT check_end_after_start CHECK (end_date > start_date)
```

#### **Capacity**
```typescript
Rules:
- Required: YES
- Type: Positive integer
- Min: 1
- Max: 100
- Example Valid: 20, 50
- Example Invalid: 0, -5, 150

Frontend:
validateProgramCapacity(capacity)

Backend:
- Check NOT NULL
- Check integer
- Check >= 1 and <= 100

Database:
capacity INTEGER NOT NULL CHECK (capacity > 0 AND capacity <= 100)
```

#### **Status Logic**
```typescript
Business Rules (Backend):
- New programs: Status = 'Draft'
- When published: Status = 'Active'
- After end_date: Status should auto-change to 'Completed'

Backend (Scheduled Job):
-- Run daily to auto-close expired programs
UPDATE programs
SET status = 'Completed'
WHERE status = 'Active'
  AND end_date < CURRENT_DATE;
  
-- This is what Anomaly Detection monitors!
-- If still 'Active' 30+ days after end_date = ANOMALY
```

---

### **4. LENDING VALIDATION**

#### **Trainee & Item Selection**
```typescript
Rules:
- Trainee ID: Required, must exist in database
- Item ID: Required, must exist in database, must be available
- Example Valid: Valid UUID of existing records
- Example Invalid: Non-existent ID, item with 0 availability

Frontend:
if (isEmpty(traineeId)) { error }
if (isEmpty(itemId)) { error }

Backend:
- Check trainee EXISTS in trainees table
- Check item EXISTS in inventory table
- Check item available_quantity > 0
- Check item condition NOT IN ('Broken', 'Lost')
- Check trainee doesn't have overdue items

Database:
trainee_id UUID NOT NULL REFERENCES trainees(id) ON DELETE RESTRICT
item_id UUID NOT NULL REFERENCES inventory(id) ON DELETE RESTRICT
```

#### **Borrow Date & Due Date**
```typescript
Rules:
- Both Required: YES
- Borrow Date: Today or past (for record keeping)
- Due Date: Must be after Borrow Date
- Duration: 1-90 days
- Example Valid: Borrow: 2025-02-18, Due: 2025-02-25 (7 days)
- Example Invalid: Due before Borrow, Duration > 90 days

Frontend:
validateLendingDates(borrowDate, dueDate)

Backend:
- Check both NOT NULL
- Check dueDate > borrowDate
- Calculate duration: (due - borrow) in days
- Check duration >= 1 and <= 90

Database:
borrow_date DATE NOT NULL
due_date DATE NOT NULL
CONSTRAINT check_due_after_borrow CHECK (due_date > borrow_date)
```

#### **Purpose**
```typescript
Rules:
- Required: YES
- Min Length: 5 characters
- Max Length: 200 characters
- Example Valid: "For Web Development Training Program"
- Example Invalid: "Use" (too short)

Frontend:
validateLength(purpose, 5, 200, 'Purpose')

Backend:
- Check NOT NULL
- Check length >= 5 and <= 200

Database:
purpose TEXT NOT NULL CHECK (length(purpose) >= 5)
```

#### **Return Date**
```typescript
Rules:
- Required: NO (only when returned)
- Must be >= Borrow Date
- Can be after Due Date (if overdue)
- Example Valid: Any date >= borrow_date
- Example Invalid: Date before borrow_date

Frontend:
if (returnDate) { validateDateRange(borrowDate, returnDate) }

Backend:
- If provided, check >= borrowDate
- Update item available_quantity: +1
- Update lending status to 'Returned'

Database:
return_date DATE
CONSTRAINT check_return_after_borrow CHECK (return_date IS NULL OR return_date >= borrow_date)
```

#### **Lending Business Logic (Backend)**
```typescript
When Creating Lending:
1. Validate trainee exists and is active
2. Validate item exists and is available
3. Check item available_quantity > 0
4. Check trainee doesn't have >3 active lendings
5. Check trainee doesn't have any overdue items
6. Create lending record
7. Decrement item available_quantity by 1
8. Create activity log entry

Backend Pseudo-code:
async function createLending(data) {
  // 1. Check trainee
  const trainee = await getTrainee(data.traineeId);
  if (!trainee || trainee.status !== 'Active') {
    throw new Error('Trainee not found or inactive');
  }
  
  // 2. Check item availability
  const item = await getInventoryItem(data.itemId);
  if (!item || item.available_quantity <= 0) {
    throw new Error('Item not available');
  }
  
  if (item.condition === 'Broken' || item.condition === 'Lost') {
    throw new Error('Item is broken or lost');
  }
  
  // 3. Check trainee lending limits
  const activeLendings = await getActiveL endings(data.traineeId);
  if (activeLendings.length >= 3) {
    throw new Error('Trainee has reached maximum active lendings (3)');
  }
  
  const overdueLendings = await getOverdueLendings(data.traineeId);
  if (overdueLendings.length > 0) {
    throw new Error('Trainee has overdue items. Must return before borrowing again.');
  }
  
  // 4. Create lending (in transaction)
  await db.transaction(async (trx) => {
    // Create lending record
    await trx.insert('lendings', {
      ...data,
      status: 'Borrowed',
      created_at: new Date()
    });
    
    // Decrement available quantity
    await trx.query(
      'UPDATE inventory SET available_quantity = available_quantity - 1 WHERE id = $1',
      [data.itemId]
    );
    
    // Log activity
    await trx.insert('activity_logs', {
      user_id: currentUser.id,
      action: 'create_lending',
      entity_type: 'lending',
      entity_id: lending.id,
      details: `Lent ${item.name} to ${trainee.first_name} ${trainee.last_name}`
    });
  });
}

When Returning Item:
1. Update lending status to 'Returned'
2. Set return_date to today
3. Increment item available_quantity by 1
4. Check if overdue (return_date > due_date)
5. If overdue, log warning/penalty
6. Create activity log entry

Backend Pseudo-code:
async function returnLending(lendingId) {
  const lending = await getLending(lendingId);
  
  if (lending.status !== 'Borrowed') {
    throw new Error('Lending already returned or cancelled');
  }
  
  const returnDate = new Date();
  const isOverdue = returnDate > new Date(lending.due_date);
  
  await db.transaction(async (trx) => {
    // Update lending
    await trx.update('lendings', lendingId, {
      status: 'Returned',
      return_date: returnDate
    });
    
    // Increment available quantity
    await trx.query(
      'UPDATE inventory SET available_quantity = available_quantity + 1 WHERE id = $1',
      [lending.item_id]
    );
    
    // If overdue, create warning
    if (isOverdue) {
      const daysOverdue = Math.ceil((returnDate - new Date(lending.due_date)) / (1000 * 60 * 60 * 24));
      await trx.insert('trainee_warnings', {
        trainee_id: lending.trainee_id,
        type: 'Overdue Return',
        description: `Returned item ${daysOverdue} days late`,
        created_at: returnDate
      });
    }
    
    // Log activity
    await trx.insert('activity_logs', {
      action: 'return_lending',
      entity_type: 'lending',
      entity_id: lendingId,
      details: `Item returned ${isOverdue ? `(${daysOverdue} days overdue)` : '(on time)'}`
    });
  });
}
```

---

## 🚀 Implementation Guide

### **Frontend Form Example**

```typescript
'use client';

import { useState } from 'react';
import { 
  validateTraineeData, 
  hasErrors,
  sanitizeString,
  sanitizePhoneNumber 
} from '@/utils/validation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

export default function TraineeForm() {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    birthdate: '',
    address: '',
    gender: ''
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Validate on blur (when user leaves field)
  const handleBlur = (field: string) => {
    const validationErrors = validateTraineeData(formData);
    
    if (validationErrors[field]) {
      setErrors(prev => ({ ...prev, [field]: validationErrors[field] }));
    } else {
      // Clear error if field is now valid
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };
  
  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Sanitize inputs
    const sanitized = {
      ...formData,
      firstName: sanitizeString(formData.firstName),
      lastName: sanitizeString(formData.lastName),
      email: sanitizeString(formData.email).toLowerCase(),
      phone: sanitizePhoneNumber(formData.phone),
      address: sanitizeString(formData.address)
    };
    
    // Validate all fields
    const validationErrors = validateTraineeData(sanitized);
    
    if (hasErrors(validationErrors)) {
      setErrors(validationErrors);
      toast.error('Please fix validation errors');
      return;
    }
    
    // Submit to backend
    setIsSubmitting(true);
    
    try {
      const response = await fetch('/api/trainees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sanitized)
      });
      
      if (!response.ok) {
        const error = await response.json();
        toast.error(error.message || 'Failed to create trainee');
        return;
      }
      
      toast.success('Trainee created successfully!');
      // Reset form or redirect...
      
    } catch (error) {
      toast.error('Network error. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="firstName">First Name *</label>
        <Input
          id="firstName"
          value={formData.firstName}
          onChange={(e) => handleChange('firstName', e.target.value)}
          onBlur={() => handleBlur('firstName')}
          className={errors.firstName ? 'border-red-500' : ''}
        />
        {errors.firstName && (
          <p className="text-sm text-red-500 mt-1">{errors.firstName}</p>
        )}
      </div>
      
      <div>
        <label htmlFor="lastName">Last Name *</label>
        <Input
          id="lastName"
          value={formData.lastName}
          onChange={(e) => handleChange('lastName', e.target.value)}
          onBlur={() => handleBlur('lastName')}
          className={errors.lastName ? 'border-red-500' : ''}
        />
        {errors.lastName && (
          <p className="text-sm text-red-500 mt-1">{errors.lastName}</p>
        )}
      </div>
      
      <div>
        <label htmlFor="email">Email *</label>
        <Input
          id="email"
          type="email"
          value={formData.email}
          onChange={(e) => handleChange('email', e.target.value)}
          onBlur={() => handleBlur('email')}
          className={errors.email ? 'border-red-500' : ''}
        />
        {errors.email && (
          <p className="text-sm text-red-500 mt-1">{errors.email}</p>
        )}
      </div>
      
      <div>
        <label htmlFor="phone">Phone Number *</label>
        <Input
          id="phone"
          type="tel"
          placeholder="09123456789"
          value={formData.phone}
          onChange={(e) => handleChange('phone', e.target.value)}
          onBlur={() => handleBlur('phone')}
          className={errors.phone ? 'border-red-500' : ''}
        />
        {errors.phone && (
          <p className="text-sm text-red-500 mt-1">{errors.phone}</p>
        )}
      </div>
      
      <div>
        <label htmlFor="birthdate">Birthdate *</label>
        <Input
          id="birthdate"
          type="date"
          value={formData.birthdate}
          onChange={(e) => handleChange('birthdate', e.target.value)}
          onBlur={() => handleBlur('birthdate')}
          className={errors.birthdate ? 'border-red-500' : ''}
        />
        {errors.birthdate && (
          <p className="text-sm text-red-500 mt-1">{errors.birthdate}</p>
        )}
      </div>
      
      <div>
        <label htmlFor="address">Address *</label>
        <Input
          id="address"
          value={formData.address}
          onChange={(e) => handleChange('address', e.target.value)}
          onBlur={() => handleBlur('address')}
          className={errors.address ? 'border-red-500' : ''}
        />
        {errors.address && (
          <p className="text-sm text-red-500 mt-1">{errors.address}</p>
        )}
      </div>
      
      <div>
        <label htmlFor="gender">Gender *</label>
        <select
          id="gender"
          value={formData.gender}
          onChange={(e) => handleChange('gender', e.target.value)}
          onBlur={() => handleBlur('gender')}
          className={errors.gender ? 'border-red-500' : ''}
        >
          <option value="">Select Gender</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
          <option value="Other">Other</option>
        </select>
        {errors.gender && (
          <p className="text-sm text-red-500 mt-1">{errors.gender}</p>
        )}
      </div>
      
      <Button 
        type="submit" 
        disabled={isSubmitting || hasErrors(errors)}
      >
        {isSubmitting ? 'Submitting...' : 'Submit'}
      </Button>
    </form>
  );
}
```

---

## ⚠️ Error Handling

### **Frontend Error Display**
```typescript
// Display field-level errors
{errors.email && (
  <p className="text-sm text-red-500 mt-1">{errors.email}</p>
)}

// Display form-level errors
{Object.keys(errors).length > 0 && (
  <div className="bg-red-50 border border-red-200 rounded p-3">
    <p className="font-semibold text-red-800">Please fix the following errors:</p>
    <ul className="list-disc list-inside text-red-700">
      {Object.entries(errors).map(([field, error]) => (
        <li key={field}>{error}</li>
      ))}
    </ul>
  </div>
)}
```

### **Backend Error Responses**
```javascript
// 400 Bad Request - Validation Error
res.status(400).json({
  error: 'Validation failed',
  details: {
    email: 'Email already exists',
    phone: 'Invalid phone format'
  }
});

// 409 Conflict - Duplicate Resource
res.status(409).json({
  error: 'Duplicate entry',
  message: 'A trainee with this email already exists'
});

// 422 Unprocessable Entity - Business Rule Violation
res.status(422).json({
  error: 'Business rule violation',
  message: 'Cannot lend item: trainee has overdue items'
});
```

---

## 🔧 Backend Requirements

### **Essential Backend Validations**

```javascript
// 1. UNIQUE EMAIL CHECK (Trainees)
async function checkUniqueEmail(email, excludeId = null) {
  const query = excludeId 
    ? 'SELECT id FROM trainees WHERE email = $1 AND id != $2'
    : 'SELECT id FROM trainees WHERE email = $1';
    
  const params = excludeId ? [email, excludeId] : [email];
  const result = await db.query(query, params);
  
  return result.rows.length === 0; // true if unique
}

// 2. AVAILABLE QUANTITY CALCULATION (Inventory)
async function calculateAvailableQuantity(itemId) {
  const result = await db.query(`
    SELECT 
      i.total_quantity,
      COUNT(l.id) as borrowed_count
    FROM inventory i
    LEFT JOIN lendings l ON i.id = l.item_id AND l.status = 'Borrowed'
    WHERE i.id = $1
    GROUP BY i.id, i.total_quantity
  `, [itemId]);
  
  const row = result.rows[0];
  return row.total_quantity - row.borrowed_count;
}

// 3. LENDING ELIGIBILITY CHECK
async function canTraineeBorrow(traineeId) {
  // Check active lendings count
  const activeLendings = await db.query(`
    SELECT COUNT(*) as count
    FROM lendings
    WHERE trainee_id = $1 AND status = 'Borrowed'
  `, [traineeId]);
  
  if (activeLendings.rows[0].count >= 3) {
    return { canBorrow: false, reason: 'Maximum active lendings reached (3)' };
  }
  
  // Check overdue items
  const overdue = await db.query(`
    SELECT COUNT(*) as count
    FROM lendings
    WHERE trainee_id = $1 
      AND status = 'Borrowed' 
      AND due_date < CURRENT_DATE
  `, [traineeId]);
  
  if (overdue.rows[0].count > 0) {
    return { canBorrow: false, reason: 'Has overdue items' };
  }
  
  return { canBorrow: true };
}

// 4. PROGRAM DATE VALIDATION
function validateProgramDates(startDate, endDate) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  if (end <= start) {
    return { valid: false, error: 'End date must be after start date' };
  }
  
  const duration = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
  
  if (duration > 365) {
    return { valid: false, error: 'Program duration cannot exceed 365 days' };
  }
  
  return { valid: true };
}

// 5. AUTO-UPDATE AVAILABLE QUANTITY (Trigger)
CREATE OR REPLACE FUNCTION update_inventory_available()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE inventory
  SET available_quantity = total_quantity - (
    SELECT COUNT(*)
    FROM lendings
    WHERE item_id = NEW.item_id
      AND status = 'Borrowed'
  )
  WHERE id = NEW.item_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER lending_update_inventory
  AFTER INSERT OR UPDATE OR DELETE ON lendings
  FOR EACH ROW
  EXECUTE FUNCTION update_inventory_available();
```

---

## ✅ Validation Checklist

### **Before Going Live:**

**Frontend:**
- [ ] All forms have validation
- [ ] Required fields marked with *
- [ ] Real-time validation on blur
- [ ] Error messages are clear
- [ ] Submit button disabled when errors exist
- [ ] Loading states during submission
- [ ] Success/error toast notifications

**Backend:**
- [ ] All required fields checked
- [ ] Format validation (email, phone, dates)
- [ ] Unique constraints enforced
- [ ] Business rules implemented
- [ ] Cross-field validation
- [ ] Proper error responses (400, 409, 422)
- [ ] Activity logging for all changes

**Database:**
- [ ] NOT NULL constraints on required fields
- [ ] UNIQUE constraints on unique fields
- [ ] CHECK constraints for ranges/formats
- [ ] Foreign key constraints with ON DELETE rules
- [ ] Triggers for auto-calculations
- [ ] Indexes on frequently queried fields

---

## 📚 Additional Resources

- **Validation Utils:** `/utils/validation.ts`
- **Type Definitions:** `/types/*.ts`
- **API Documentation:** `/docs/api/API_INTEGRATION_GUIDE.md`
- **Backend Requirements:** `/docs/api/BACKEND_API_REQUIREMENTS.md`

---

*Created: February 2025*  
*For: Bongabong Manpower Development Center (BMDC)*  
*Status: Ready for Implementation* ✅
