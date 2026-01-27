# MedFlow HMS - Comprehensive Security & Code Audit Report

**Audit Date:** January 27, 2026
**Project:** MedFlow HMS (Hospital Management System)
**Version:** 0.1.0

---

## Executive Summary

This audit covers the MedFlow HMS project - a Next.js 16 / React 19 healthcare management application using SQLite with Prisma ORM. The audit identifies **critical security vulnerabilities**, **code quality issues**, **architectural concerns**, and provides **prioritized recommendations**.

### Risk Assessment Overview

| Category | Severity | Count |
|----------|----------|-------|
| 🔴 Critical Security | HIGH | 5 |
| 🟠 Code Quality | MEDIUM | 7 |
| 🟡 Data Handling | MEDIUM | 4 |
| 🔵 Missing Features | LOW | 15+ |

**Verdict:** This project is **NOT production-ready** due to critical security gaps. No real patient data should be stored until authentication and authorization are implemented.

---

## 1. Project Overview

| Aspect | Details |
|--------|---------|
| **Framework** | Next.js 16.1.5, React 19.2.4 |
| **Database** | SQLite (better-sqlite3) + Prisma 7.2.0 |
| **Styling** | TailwindCSS 4.1.18 |
| **Charts** | Recharts 3.6.0 |
| **Language** | TypeScript 5 |
| **Architecture** | App Router + Server Actions |

### Application Modules
- **Doctor Dashboard** (`/doctor`) - View appointments, manage casepapers
- **Reception Dashboard** (`/reception`) - Book appointments, patient management, calendar
- **Reports Dashboard** (`/reports`) - Analytics (placeholder)
- **Admin Panel** (`/admin`) - Clinic settings

### Database Models
- **Patient** - Core patient information with soft delete support
- **Clinic** - Clinic settings and configuration
- **Casepaper** - Medical case files linked to patients
- **Appointment** - Scheduling with status tracking (SCHEDULED/WAITING/COMPLETED/CANCELLED)

---

## 2. Critical Security Issues 🔴

### 2.1 NO AUTHENTICATION SYSTEM
**Severity: CRITICAL**

**Finding:** The application has no functional authentication system.

**Evidence:**
- Login page (`app/(marketing)/login/page.tsx`) contains UI only - no form submission handler
- Signup page (`app/(marketing)/signup/page.tsx`) - same issue
- No session management, JWT, or OAuth implementation
- No password storage or hashing

**Impact:**
- All users can access all parts of the application
- No user identification or accountability
- Cannot track who performs actions

**Affected Files:**
- `app/(marketing)/login/page.tsx`
- `app/(marketing)/signup/page.tsx`

**Recommendation:** Implement NextAuth.js or similar authentication solution with proper session management.

---

### 2.2 NO AUTHORIZATION / ROLE-BASED ACCESS CONTROL
**Severity: CRITICAL**

**Finding:** No role-based access control exists. All routes are publicly accessible.

**Evidence:**
- `/admin` - Accessible without admin verification
- `/doctor` - Accessible without doctor role check
- `/reception` - Accessible without staff verification
- Hardcoded user names: "Dr. Sarah Smith", "Reception", "Admin" displayed statically
- No permission checks in any server action

**Impact:**
- Receptionist can access and modify admin settings
- Unauthorized users can view all patient data
- No audit trail of who accessed what

**Affected Files:**
- `app/(app)/doctor/Doctor_Page.tsx` - Line 180: Hardcoded "Dr. Sarah Smith"
- `app/(app)/reception/Reception_Page.tsx` - Line 73: Hardcoded "Reception"
- `app/components/Navbar.tsx` - All navigation links visible to all users

**Recommendation:**
1. Create User model with role field (ADMIN, DOCTOR, RECEPTIONIST)
2. Add middleware.ts for route protection
3. Add role checks to all server actions

---

### 2.3 UNPROTECTED SERVER ACTIONS
**Severity: CRITICAL**

**Finding:** All server actions can be invoked by anyone without authentication.

**Vulnerable Actions:**
| Action | File | Risk |
|--------|------|------|
| `createPatientAndCasepaper()` | `app/actions/patient.ts` | Anyone can create patient records |
| `searchPatient()` | `app/actions/patient.ts` | PHI data exposure |
| `bookAppointment()` | `app/actions/appointment.ts` | Unauthorized scheduling |
| `rescheduleAppointment()` | `app/actions/appointment.ts` | Modify any appointment |
| `updateClinicSettings()` | `app/actions/settings.ts` | Change admin settings |

**Code Example (settings.ts:24):**
```typescript
export async function updateClinicSettings(prevState, formData) {
    // ⚠️ No authorization check!
    const defaultVisitType = formData.get('defaultVisitType') as string;
    // ... directly updates settings
}
```

**Impact:** Complete compromise of application data integrity.

**Recommendation:** Add authentication middleware to all server actions:
```typescript
export async function updateClinicSettings(prevState, formData) {
    const session = await getServerSession();
    if (!session || session.user.role !== 'ADMIN') {
        return { success: false, message: 'Unauthorized' };
    }
    // ... proceed with action
}
```

---

### 2.4 PATIENT PHI DATA EXPOSURE
**Severity: CRITICAL (HIPAA/GDPR Violation)**

**Finding:** Protected Health Information (PHI) is exposed without proper safeguards.

**Issues:**
1. **Unencrypted Storage:** Patient data stored as plain text in SQLite
2. **No Audit Logging:** No tracking of who accesses patient records
3. **No Data Masking:** Search results return full patient details
4. **Soft Delete Insufficient:** `deletedAt` field doesn't satisfy GDPR "right to be forgotten"

**Code Example (patient.ts:322-336):**
```typescript
const results = uniquePatients.map(patient => ({
    patient: {
        id: patient.id,
        name: patient.name,        // Full name exposed
        phone: patient.phone,      // Full phone exposed
        gender: patient.gender,    // PHI exposed
        age: patient.age,          // PHI exposed
        email: patient.email       // Full email exposed
    }
}))
```

**Impact:**
- HIPAA non-compliance (healthcare data protection)
- GDPR non-compliance (EU data protection)
- No accountability for data access
- Data breach risk

**Recommendation:**
1. Implement field-level encryption for sensitive data
2. Add audit logging table to track all PHI access
3. Implement data masking (e.g., show only last 4 digits of phone)
4. Add proper data deletion procedures for GDPR compliance

---

### 2.5 DATABASE SECURITY WEAKNESSES
**Severity: HIGH**

**Findings:**

1. **Unencrypted Database File:**
   - Location: `prisma/dev.db`
   - Direct file access possible
   - No at-rest encryption

2. **Verbose Logging:**
   ```typescript
   console.log(`Rescheduling Appt ${appointmentId} to ${newDate.toISOString()}`);
   ```
   - Exposes operational data
   - Could leak to client in development

3. **No Backup Strategy:** No automated backup configuration found

4. **Development Config in Production Risk:**
   ```typescript
   // next.config.ts
   allowedDevOrigins: ["localhost:3000", "192.168.0.132:3000"]
   ```
   - Hardcoded IP addresses

**Recommendation:**
1. Use encrypted SQLite or migrate to PostgreSQL with TLS
2. Remove console.log statements or use proper logging library
3. Implement automated backup strategy
4. Use environment variables for all configuration

---

## 3. Code Quality Issues 🟠

### 3.1 Race Conditions in Patient Creation
**Severity: MEDIUM**

**File:** `app/actions/patient.ts` (Lines 150-200)

**Issue:** Multiple database operations not wrapped in transaction:
```typescript
// These should be atomic but are separate operations
const patient = await prisma.patient.upsert({...});
const casepaper = await prisma.casepaper.create({...});
const existingAppointment = await prisma.appointment.findFirst({...});
await prisma.appointment.create({...});
```

**Risk:** If casepaper creation fails after patient creation, data becomes inconsistent.

**Note:** `rescheduleAppointment()` correctly uses `prisma.$transaction()`.

**Fix:**
```typescript
const result = await prisma.$transaction(async (tx) => {
    const patient = await tx.patient.upsert({...});
    const casepaper = await tx.casepaper.create({...});
    const appointment = await tx.appointment.create({...});
    return { patient, casepaper, appointment };
});
```

---

### 3.2 Inconsistent Double-Booking Logic
**Severity: MEDIUM**

**Issue:** Different validation rules for booking vs. rescheduling:

| Operation | Validation |
|-----------|------------|
| `createPatientAndCasepaper` | Exact time + same doctor only |
| `rescheduleAppointment` | Exact time + 1-hour window + patient conflicts |

**Impact:** Users may be confused by inconsistent behavior.

**Recommendation:** Standardize validation logic in a shared function.

---

### 3.3 Large Monolithic Components
**Severity: MEDIUM**

**File:** `app/(app)/reception/Reception_Page.tsx` - **1,073 lines**

**Issues:**
- Calendar logic, appointment display, forms, modals all in one file
- Difficult to test individual features
- Hard to maintain and debug

**Recommendation:** Split into:
- `components/reception/Calendar.tsx`
- `components/reception/AppointmentsList.tsx`
- `components/reception/PatientForm.tsx`
- `components/reception/BookingModal.tsx`

---

### 3.4 Manual Refresh Anti-Pattern
**Severity: LOW**

**Issue:**
```typescript
const [refreshKey, setRefreshKey] = useState(0);

// Force re-fetch by changing key
setRefreshKey(prev => prev + 1);

useEffect(() => {
  fetchAppointments();
}, [selectedDate, refreshKey]);
```

**Better Approach:** Use `revalidatePath()` from Next.js or implement React Query/SWR.

---

### 3.5 Zod Validation Not Utilized
**Severity: LOW**

**Issue:** `zod: ^4.2.1` is in package.json but never imported or used.

**Current Validation (manual):**
```typescript
if (!/^\d{10}$/.test(cleanedPhone)) {
    return { success: false, message: 'Phone number must be exactly 10 digits' };
}
```

**Better with Zod:**
```typescript
const patientSchema = z.object({
    name: z.string().min(1).max(255),
    phone: z.string().regex(/^\d{10}$/, 'Must be 10 digits'),
    age: z.number().min(0).max(150),
    email: z.string().email().optional(),
    gender: z.enum(['MALE', 'FEMALE', 'OTHER'])
});
```

---

### 3.6 Inconsistent API Response Formats
**Severity: LOW**

**Issue:**
```typescript
// createPatientAndCasepaper returns
{ success: boolean, message: string, data?: {...} }

// searchPatient returns
{ success: boolean, results: [...] }  // Different!

// rescheduleAppointment returns
{ success: boolean, message: string }  // No data
```

**Recommendation:** Standardize all responses:
```typescript
interface ActionResponse<T> {
    success: boolean;
    message: string;
    data?: T;
    errors?: Record<string, string>;
}
```

---

### 3.7 N+1 Query Problem in Search
**Severity: LOW**

**File:** `app/actions/patient.ts` (Lines 270-310)

**Issue:** Two separate queries that could be combined:
```typescript
const casepaperMatches = await prisma.casepaper.findMany({...});
const directPatients = await prisma.patient.findMany({...});
```

**Recommendation:** Combine into single optimized query or use Prisma's `$queryRaw` for complex searches.

---

## 4. Data Handling Issues 🟡

### 4.1 Timezone Handling Bug
**Severity: MEDIUM**

**File:** `app/(app)/reception/Reception_Page.tsx`

**Issue:**
```typescript
const appointmentDateTime = new Date(`${appointmentDate}T${appointmentTime}`);
```
Parses in local timezone - could shift appointments when deployed to different timezone.

**Recommendation:** Store and transmit all dates as UTC ISO strings, convert to local only for display.

---

### 4.2 Phone Number as Unique Key Risk
**Severity: MEDIUM**

**Issue:**
```typescript
patient = await prisma.patient.upsert({
    where: { phone: cleanedPhone },
```

**Risk:** If same phone number used by different person (family member, changed ownership), could update wrong record.

**Recommendation:** Consider composite unique key (phone + name) or separate lookup verification step.

---

### 4.3 String-Based Enums Without Type Safety
**Severity: LOW**

**Issue:**
```typescript
// Valid: "SCHEDULED", "WAITING", "COMPLETED", "CANCELLED"
const status: String = "SCHEDULED";  // Typos not caught!
```

**Recommendation:** Use TypeScript const assertions:
```typescript
const APPOINTMENT_STATUS = {
    SCHEDULED: 'SCHEDULED',
    WAITING: 'WAITING',
    COMPLETED: 'COMPLETED',
    CANCELLED: 'CANCELLED'
} as const;
type AppointmentStatus = typeof APPOINTMENT_STATUS[keyof typeof APPOINTMENT_STATUS];
```

---

### 4.4 Missing Error Boundaries
**Severity: LOW**

**Issue:** No React error boundaries in component tree. Async errors crash entire page.

**Recommendation:** Add error boundaries:
```tsx
// app/components/ErrorBoundary.tsx
class ErrorBoundary extends React.Component {
    state = { hasError: false };
    static getDerivedStateFromError() { return { hasError: true }; }
    render() {
        if (this.state.hasError) return <ErrorFallback />;
        return this.props.children;
    }
}
```

---

## 5. Missing Features Checklist

### Security (Must Have)
- [ ] User authentication (NextAuth/JWT)
- [ ] Role-based access control (RBAC)
- [ ] Session management
- [ ] Password hashing
- [ ] Authentication middleware for routes
- [ ] Auth guards for server actions
- [ ] Rate limiting
- [ ] Security headers (CSP, HSTS, X-Frame-Options)
- [ ] HTTPS enforcement

### Data Protection (Must Have for Healthcare)
- [ ] Database encryption (at rest)
- [ ] Data encryption (in transit)
- [ ] Audit logging for PHI access
- [ ] Data masking for sensitive fields
- [ ] GDPR compliance (proper deletion)
- [ ] HIPAA compliance measures
- [ ] Automated backups

### Code Quality (Should Have)
- [ ] Zod validation schemas
- [ ] React error boundaries
- [ ] Centralized error logging
- [ ] Standardized API responses
- [ ] Component splitting (Reception page)
- [ ] Integration tests
- [ ] E2E tests
- [ ] CI/CD pipeline

### Performance (Nice to Have)
- [ ] React Query/SWR for data fetching
- [ ] Proper cache invalidation
- [ ] Database query optimization
- [ ] Lazy loading for large components

---

## 6. Prioritized Remediation Plan

### Phase 1: Security Foundation (URGENT - Week 1-2)

| Task | Priority | Effort |
|------|----------|--------|
| Implement NextAuth.js authentication | P0 | High |
| Add User model to Prisma schema | P0 | Low |
| Create middleware.ts for route protection | P0 | Medium |
| Add auth guards to all server actions | P0 | Medium |
| Remove hardcoded user names | P0 | Low |

### Phase 2: Data Protection (HIGH - Week 2-3)

| Task | Priority | Effort |
|------|----------|--------|
| Implement audit logging table | P1 | Medium |
| Add logging to all PHI access | P1 | Medium |
| Implement data masking for search results | P1 | Low |
| Configure database backups | P1 | Medium |
| Add security headers via middleware | P1 | Low |

### Phase 3: Code Quality (MEDIUM - Week 3-4)

| Task | Priority | Effort |
|------|----------|--------|
| Add Zod validation schemas | P2 | Medium |
| Wrap patient creation in transaction | P2 | Low |
| Standardize API response format | P2 | Low |
| Split Reception_Page.tsx into components | P2 | High |
| Add React error boundaries | P2 | Low |

### Phase 4: Testing & Polish (Week 4+)

| Task | Priority | Effort |
|------|----------|--------|
| Add unit tests for server actions | P3 | High |
| Add E2E tests for critical flows | P3 | High |
| Implement proper timezone handling | P3 | Medium |
| Replace refresh key with React Query | P3 | Medium |
| Add centralized logging (e.g., Pino) | P3 | Low |

---

## 7. Files Requiring Immediate Attention

### Critical Priority
| File | Issue | Action |
|------|-------|--------|
| `app/actions/patient.ts` | No auth, race conditions | Add auth checks, wrap in transaction |
| `app/actions/appointment.ts` | No auth checks | Add auth middleware |
| `app/actions/settings.ts` | No admin-only guard | Add role verification |
| `middleware.ts` | **DOES NOT EXIST** | Create for route protection |

### High Priority
| File | Issue | Action |
|------|-------|--------|
| `prisma/schema.prisma` | No User model | Add User model with roles |
| `app/(app)/reception/Reception_Page.tsx` | 1073 lines | Split into components |
| `app/components/Navbar.tsx` | No role-based links | Add conditional rendering |

### Medium Priority
| File | Issue | Action |
|------|-------|--------|
| `app/types/index.ts` | No validation schemas | Add Zod schemas |
| `lib/prisma.ts` | No query logging | Add logging for audit |
| `app/(marketing)/login/page.tsx` | Non-functional | Connect to NextAuth |

---

## 8. Verification Checklist

After implementing fixes, verify:

### Security Testing
- [ ] Unauthorized access to `/admin` blocked
- [ ] Unauthorized access to `/doctor` blocked
- [ ] Server actions reject unauthenticated requests
- [ ] Role-based permissions enforced
- [ ] Cannot inject SQL via search
- [ ] Cannot perform XSS attacks

### Functional Testing
- [ ] Login/logout works correctly
- [ ] Appointment booking flow complete
- [ ] Patient search returns correct results
- [ ] Rescheduling validates properly
- [ ] Calendar displays appointments correctly
- [ ] Settings update correctly (admin only)

### Data Integrity Testing
- [ ] Concurrent bookings handled correctly
- [ ] No race conditions in patient creation
- [ ] Soft delete works as expected
- [ ] Audit log captures all PHI access

---

## Conclusion

MedFlow HMS demonstrates solid architectural choices with Next.js 16, React 19, Server Actions, and Prisma ORM. The codebase is well-organized with clear separation of concerns.

However, **critical security vulnerabilities** prevent this application from being production-ready:

1. **No authentication** - Anyone can access any page
2. **No authorization** - No role-based access control
3. **PHI exposure** - Patient data unprotected
4. **No audit trail** - Cannot track data access

**Recommendation:** Do not deploy to production or store real patient data until Phase 1 and Phase 2 remediation items are complete. This application handles Protected Health Information (PHI) and must comply with HIPAA and potentially GDPR regulations.

---

*Report generated by security audit on January 27, 2026*