# 🔍 WHAT IS A DATA ANOMALY?
## Understanding Anomaly Detection for BMDC

---

## 📖 **Definition of "Anomaly"**

### **Dictionary Definition:**
**Anomaly** (noun) - *Something that deviates from what is standard, normal, or expected.*

### **In Data Management:**
**Data Anomaly** = *Any piece of data that violates logical rules, business constraints, or expected patterns.*

---

## 🎯 **Simple Explanation**

Think of anomalies like these real-world examples:

```
Normal vs. Anomaly:

✅ NORMAL: Car has 4 wheels
❌ ANOMALY: Car has 3 wheels (something is wrong!)

✅ NORMAL: Person is 25 years old
❌ ANOMALY: Person is 250 years old (impossible!)

✅ NORMAL: Store has 10 items in stock
❌ ANOMALY: Store has -5 items in stock (mathematically impossible!)

✅ NORMAL: One person, one email address
❌ ANOMALY: Two different people, same email (shouldn't happen!)
```

**In short:** An anomaly is when data is **weird, wrong, impossible, or suspicious**.

---

## 🏫 **BMDC-Specific Anomalies Explained**

Let me explain each category and WHY they're considered anomalies:

---

### **1. TRAINEE ANOMALIES**

#### **A. Duplicate Email Address**

**Normal Situation:**
```
Trainee #1: Maria Santos (maria.santos@gmail.com)
Trainee #2: Juan Cruz (juan.cruz@gmail.com)
Trainee #3: Ana Garcia (ana.garcia@gmail.com)

✅ Each person has unique email = NORMAL
```

**Anomaly:**
```
Trainee #1: Maria Santos (maria.santos@gmail.com)
Trainee #2: Juan Cruz (juan.cruz@gmail.com)
Trainee #3: Ana Garcia (maria.santos@gmail.com) ← SAME EMAIL!

❌ Two people, same email = ANOMALY
```

**Why it's an anomaly:**
- Email addresses are supposed to be unique to one person
- This violates the "uniqueness constraint"
- Could be:
  - Staff accidentally created duplicate record for Maria
  - Ana typed wrong email
  - Data entry error
  - System glitch

**Expected Behavior:** One email = One person  
**Detected Behavior:** One email = Two people  
**Conclusion:** ANOMALY! ⚠️

---

#### **B. Invalid Phone Number**

**Normal Situation:**
```
Trainee #1: Phone: 0912-345-6789  ✅ Valid format
Trainee #2: Phone: 0917-123-4567  ✅ Valid format
Trainee #3: Phone: 0922-987-6543  ✅ Valid format
```

**Anomaly:**
```
Trainee #4: Phone: 123              ❌ Too short!
Trainee #5: Phone: 09123456789012   ❌ Too long!
Trainee #6: Phone: ABCD-EFG-HIJK    ❌ Letters in phone number!
Trainee #7: Phone: (empty)          ❌ Required field missing!
```

**Why it's an anomaly:**
- Philippine phone numbers have specific format (0XXX-XXX-XXXX)
- Must be 11 digits
- Must contain only numbers (0-9)
- This is a **format violation**

**Expected Behavior:** Valid phone format  
**Detected Behavior:** Invalid phone format  
**Conclusion:** ANOMALY! ⚠️

---

#### **C. Missing Required Information**

**Normal Situation:**
```
Trainee Record:
✅ Name: Maria Santos
✅ Email: maria@gmail.com
✅ Phone: 0912-345-6789
✅ Address: Bongabong, Oriental Mindoro
✅ Date of Birth: 1998-05-15
✅ Gender: Female
```

**Anomaly:**
```
Trainee Record:
✅ Name: Juan Cruz
✅ Email: juan@gmail.com
❌ Phone: (blank)         ← MISSING!
❌ Address: (blank)       ← MISSING!
✅ Date of Birth: 1995-03-20
✅ Gender: Male
```

**Why it's an anomaly:**
- TESDA requires complete trainee information
- Phone and address are mandatory fields
- Cannot contact trainee without phone
- This is a **data completeness violation**

**Expected Behavior:** All required fields filled  
**Detected Behavior:** Required fields empty  
**Conclusion:** ANOMALY! ⚠️

---

#### **D. Age/Birthdate Mismatch**

**Normal Situation:**
```
Trainee: Ana Garcia
Date of Birth: 2000-01-15
Calculated Age: 25 years (as of 2025)
Entered Age: 25

✅ Birth date matches age = NORMAL
```

**Anomaly:**
```
Trainee: Pedro Reyes
Date of Birth: 2000-01-15
Calculated Age: 25 years (as of 2025)
Entered Age: 45  ← DOESN'T MATCH!

❌ Birth date says 25, but age field says 45 = ANOMALY
```

**Why it's an anomaly:**
- Age should be calculated from birth date automatically
- These two numbers must match
- This is a **logical inconsistency**

**Expected Behavior:** Age = Current Year - Birth Year  
**Detected Behavior:** Age ≠ Current Year - Birth Year  
**Conclusion:** ANOMALY! ⚠️

---

### **2. INVENTORY ANOMALIES**

#### **A. Negative Stock Quantity**

**Normal Situation:**
```
Item: Laptop Dell XPS 15
Total Quantity: 10
Borrowed: 8
Available: 2    ✅ Positive number = NORMAL
```

**Anomaly:**
```
Item: Laptop Dell XPS 15
Total Quantity: 10
Borrowed: 12    ← MORE THAN TOTAL!
Available: -2   ❌ NEGATIVE NUMBER!

This is MATHEMATICALLY IMPOSSIBLE!
```

**Why it's an anomaly:**
- You cannot have negative physical items
- Cannot borrow 12 laptops when you only have 10
- This is a **mathematical impossibility**
- Indicates data corruption or calculation error

**Expected Behavior:** Available ≥ 0 (zero or positive)  
**Detected Behavior:** Available < 0 (negative)  
**Conclusion:** ANOMALY! ⚠️

**Real-world analogy:**
```
"You have -3 apples in your basket"
This makes NO SENSE! You can't have negative apples!
```

---

#### **B. Total Quantity Less Than Borrowed**

**Normal Situation:**
```
Item: Projector Epson
Total Quantity: 5
Borrowed: 3
Available: 2

✅ Borrowed (3) < Total (5) = NORMAL
✅ Borrowed (3) + Available (2) = Total (5) ✓
```

**Anomaly:**
```
Item: Projector Epson
Total Quantity: 5
Borrowed: 7     ← IMPOSSIBLY HIGH!
Available: -2   ← NEGATIVE!

❌ Borrowed (7) > Total (5) = IMPOSSIBLE!
```

**Why it's an anomaly:**
- Cannot lend more items than you own
- Basic math violation: Borrowed + Available MUST equal Total
- This is a **logical impossibility**

**Expected Behavior:** Borrowed ≤ Total  
**Detected Behavior:** Borrowed > Total  
**Conclusion:** ANOMALY! ⚠️

**Real-world analogy:**
```
"You have 5 books, but 7 people borrowed them"
HOW?! Where did the extra 2 books come from?!
```

---

#### **C. Broken/Lost Item Still Active**

**Normal Situation:**
```
Item: Laptop #001
Status: Available     ✅ Can be borrowed
Condition: Good       ✅ Working properly
Borrowed Count: 5     ✅ Being used
```

**Anomaly:**
```
Item: Laptop #005
Status: Available     ← Says it's available!
Condition: Broken     ← But it's broken!
Borrowed Count: 0     ← Nobody can use it!

❌ Status says "Available" but item is broken = ANOMALY
```

**Why it's an anomaly:**
- Broken items should be marked "Unavailable"
- Cannot lend broken equipment
- This is a **status inconsistency**

**Expected Behavior:** If Condition = Broken, then Status = Unavailable  
**Detected Behavior:** Condition = Broken BUT Status = Available  
**Conclusion:** ANOMALY! ⚠️

---

### **3. LENDING ANOMALIES**

#### **A. Extremely Overdue (90+ Days)**

**Normal Situation:**
```
Lending Record:
Borrowed Date: Jan 15, 2025
Due Date: Jan 22, 2025
Today's Date: Jan 20, 2025
Status: Borrowed
Days Overdue: -2 (not yet due)

✅ Item returned on time = NORMAL
```

**Anomaly:**
```
Lending Record:
Borrowed Date: Oct 15, 2024
Due Date: Oct 22, 2024
Today's Date: Feb 18, 2025
Status: Borrowed     ← STILL BORROWED!
Days Overdue: 119    ← FOUR MONTHS LATE!

❌ Item 119 days overdue = ANOMALY
```

**Why it's an anomaly:**
- Normal lending period: 7-14 days
- After 30 days overdue: Warning
- After 60 days overdue: Critical
- After 90 days overdue: **ANOMALY** (extremely unusual)
- This is a **time-based violation**

**Expected Behavior:** Items returned within 7-14 days  
**Detected Behavior:** Item not returned for 119 days  
**Conclusion:** ANOMALY! ⚠️

**Real-world analogy:**
```
You lend your friend a book for 1 week.
4 months later, they still haven't returned it!
This is NOT NORMAL behavior!
```

---

#### **B. Return Date Before Borrow Date**

**Normal Situation:**
```
Lending Record:
Borrowed: Jan 15, 2025
Returned: Jan 20, 2025
Duration: 5 days

✅ Returned AFTER borrowed = NORMAL
```

**Anomaly:**
```
Lending Record:
Borrowed: Jan 20, 2025    ← Borrowed on 20th
Returned: Jan 15, 2025    ← Returned on 15th?!

❌ Returned 5 days BEFORE it was borrowed!
❌ TIME TRAVEL IS IMPOSSIBLE!
```

**Why it's an anomaly:**
- Cannot return something before you borrow it
- Violates the laws of time and causality
- This is a **temporal impossibility**
- Indicates data entry error

**Expected Behavior:** Return Date > Borrow Date  
**Detected Behavior:** Return Date < Borrow Date  
**Conclusion:** ANOMALY! ⚠️

**Real-world analogy:**
```
"I returned your book on Monday.
 Oh, and I borrowed it on Friday."
 
THAT MAKES NO SENSE! Can't return before borrowing!
```

---

#### **C. Item Borrowed by Non-Existent Trainee**

**Normal Situation:**
```
Lending Record:
Item: Laptop #001
Borrowed by: TRN-2024-045 (Maria Santos)
Trainee exists in database: ✅ YES

✅ Valid trainee = NORMAL
```

**Anomaly:**
```
Lending Record:
Item: Projector #003
Borrowed by: TRN-2024-999 (Ghost User)
Trainee exists in database: ❌ NO!

❌ Lending record points to non-existent trainee = ANOMALY
```

**Why it's an anomaly:**
- Cannot lend items to people who don't exist
- This is an **orphaned record** (record has no parent)
- Indicates:
  - Trainee was deleted but lending wasn't
  - Wrong trainee ID entered
  - Database corruption

**Expected Behavior:** Every lending has valid trainee  
**Detected Behavior:** Lending has invalid trainee reference  
**Conclusion:** ANOMALY! ⚠️

---

### **4. PROGRAM ANOMALIES**

#### **A. End Date Before Start Date**

**Normal Situation:**
```
Program: Web Development Bootcamp
Start Date: June 1, 2025
End Date: August 1, 2025
Duration: 61 days

✅ End after start = NORMAL
```

**Anomaly:**
```
Program: Culinary Arts Training
Start Date: June 15, 2025   ← Starts on 15th
End Date: June 1, 2025      ← Ends on 1st?!

❌ Ends 14 days BEFORE it starts!
❌ TIME TRAVEL AGAIN!
```

**Why it's an anomaly:**
- Programs cannot end before they start
- Violates temporal logic
- This is a **date logic violation**

**Expected Behavior:** End Date > Start Date  
**Detected Behavior:** End Date < Start Date  
**Conclusion:** ANOMALY! ⚠️

---

#### **B. Program Past End Date But Still Active**

**Normal Situation:**
```
Program: Computer Literacy 2024
Start Date: Jan 1, 2024
End Date: Dec 31, 2024
Today's Date: Feb 18, 2025
Status: Completed    ✅ Properly closed

✅ Past programs marked completed = NORMAL
```

**Anomaly:**
```
Program: Welding Basics 2023
Start Date: Jan 1, 2023
End Date: Dec 31, 2023
Today's Date: Feb 18, 2025    ← 14 months later!
Status: Active    ❌ Still showing as active!

❌ Program ended 14 months ago but still active = ANOMALY
```

**Why it's an anomaly:**
- Programs should auto-close after end date
- Cannot accept new trainees for past programs
- This is a **status inconsistency**

**Expected Behavior:** If Today > End Date, then Status = Completed  
**Detected Behavior:** Today > End Date BUT Status = Active  
**Conclusion:** ANOMALY! ⚠️

---

### **5. ACTIVITY LOG ANOMALIES**

#### **A. Suspicious Bulk Deletions**

**Normal Situation:**
```
Admin Activity (9:00 AM - 10:00 AM):
- Created 2 trainee records
- Updated 3 inventory items
- Deleted 1 old test record

✅ Normal administrative work = NORMAL
```

**Anomaly:**
```
Admin Activity (11:30 PM - 12:00 AM):
- Deleted 52 records
- All deletions in 30 minutes
- At midnight (unusual time)

❌ Mass deletions at unusual hour = ANOMALY
```

**Why it's an anomaly:**
- Normal: Delete 1-5 records occasionally
- Unusual: Delete 50+ records at once
- Suspicious: Doing it at midnight
- This is a **pattern anomaly** (unusual behavior pattern)
- Could indicate:
  - Mistake (accidental mass delete)
  - Malicious action
  - Data cleanup (but should be documented)

**Expected Behavior:** 0-5 deletions per hour during business hours  
**Detected Behavior:** 52 deletions in 30 minutes at midnight  
**Conclusion:** ANOMALY! ⚠️

---

#### **B. Login Outside Business Hours**

**Normal Situation:**
```
Login Activity:
User: maria_staff
Time: 9:30 AM (Monday)
Location: BMDC Office

✅ Business hours login = NORMAL
```

**Anomaly:**
```
Login Activity:
User: juan_admin
Time: 2:45 AM (Sunday)    ← Middle of night!
Location: Unknown IP

❌ Login at 2:45 AM on weekend = ANOMALY
```

**Why it's an anomaly:**
- BMDC office hours: 8 AM - 5 PM, Monday-Friday
- 2:45 AM login is extremely unusual
- This is a **temporal pattern anomaly**
- Could indicate:
  - Account compromised
  - Unauthorized access
  - Staff working unusual hours (should be documented)

**Expected Behavior:** Logins during 8 AM - 5 PM, Mon-Fri  
**Detected Behavior:** Login at 2:45 AM Sunday  
**Conclusion:** ANOMALY! ⚠️

---

## 🎯 **Types of Anomalies**

Anomalies fall into these categories:

### **1. Mathematical Impossibilities**
```
❌ Negative quantities (-5 laptops)
❌ Division by zero
❌ Percentages > 100% or < 0%
```

### **2. Logical Inconsistencies**
```
❌ Return date before borrow date
❌ End date before start date
❌ Age doesn't match birthdate
```

### **3. Business Rule Violations**
```
❌ Duplicate email addresses
❌ Missing required fields
❌ Items extremely overdue (90+ days)
```

### **4. Format Violations**
```
❌ Invalid phone number format
❌ Invalid email format
❌ Wrong data type (text in number field)
```

### **5. Pattern Anomalies**
```
❌ Unusual activity patterns (bulk deletions)
❌ Suspicious timing (midnight logins)
❌ Unexpected value ranges
```

### **6. Reference Integrity Violations**
```
❌ Lending references non-existent trainee
❌ Orphaned records
❌ Broken relationships between tables
```

---

## 📊 **How Anomalies Are Detected**

### **Detection Methods:**

```
1. Rule-Based Detection
   - Check against defined rules
   - Example: Available quantity must be ≥ 0
   
2. Statistical Detection
   - Find values outside normal range
   - Example: Age > 100 years (unusual)
   
3. Pattern Detection
   - Identify unusual patterns
   - Example: 50+ deletions in 1 hour
   
4. Relationship Detection
   - Check data relationships
   - Example: Borrowed + Available = Total
   
5. Temporal Detection
   - Time-based validation
   - Example: 90+ days overdue
```

---

## 🎯 **Why Detection Matters**

```
WITHOUT Detection:
❌ Staff enters -5 laptops → Nobody notices for weeks
❌ Program ends 6 months ago → Still accepting registrations
❌ 50 records deleted at midnight → Discovered too late
❌ Duplicate emails → Reports show wrong counts

WITH Detection:
✅ Negative quantity → Alert within 24 hours
✅ Expired program → Auto-flagged immediately  
✅ Suspicious activity → Security notification sent
✅ Duplicates → Caught same day, fixed quickly
```

---

## 💡 **Simple Summary**

**An anomaly is data that is:**

```
🚫 WRONG       (mathematically impossible)
🚫 WEIRD       (unusual patterns)
🚫 BROKEN      (violates rules)
🚫 SUSPICIOUS  (potential fraud/error)
🚫 INCONSISTENT (doesn't match other data)
```

**Examples:**
- ❌ Negative inventory = WRONG (impossible)
- ❌ 52 deletions at midnight = WEIRD (unusual)
- ❌ Missing required fields = BROKEN (rule violation)
- ❌ Duplicate emails = INCONSISTENT (uniqueness violation)
- ❌ 120 days overdue = SUSPICIOUS (forgotten/lost item)

---

## 🎓 **For BMDC Staff**

When you see an anomaly alert, it means:

```
"The system found something that doesn't make sense.
 Please review and fix it!"
```

**Common causes:**
- ✏️ Typo during data entry
- 🤔 Misunderstanding of field meaning
- 💻 System glitch
- 🔄 Old data that wasn't updated
- 😰 Genuine mistake

**Not a punishment!** Just a helpful alert to maintain data quality! 😊

---

## ✅ **The Goal**

```
GOAL: Keep ALL data "normal" (no anomalies)

Normal data = Clean, accurate, trustworthy
Anomaly data = Needs attention and fixing

System helps you find anomalies automatically
→ You fix them quickly
→ Database stays clean forever! ✨
```

---

**Think of it like spell-check for your data!** 📝✨

Just like spell-check finds typos in your writing, Anomaly Detection finds "typos" in your database!

---

*Created: January 2025*  
*For: Bongabong Manpower Development Center*
