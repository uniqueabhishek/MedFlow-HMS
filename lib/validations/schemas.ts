/**
 * Zod Validation Schemas for MedFlow HMS
 *
 * Centralized validation schemas for all domain entities.
 * These schemas provide:
 * - Type-safe validation at runtime
 * - Automatic TypeScript type inference
 * - Consistent error messages
 * - Reusable validation logic
 */

import { z } from 'zod'

// =============================================================================
// ENUMS & CONSTANTS
// =============================================================================

export const GenderEnum = z.enum(['MALE', 'FEMALE', 'OTHER'])
export const VisitTypeEnum = z.enum(['OPD', 'IPD'])
export const AppointmentTypeEnum = z.enum(['CONSULTATION', 'FOLLOWUP', 'GENERAL_CHECKUP', 'EMERGENCY'])
export const AppointmentStatusEnum = z.enum(['SCHEDULED', 'WAITING', 'COMPLETED', 'CANCELLED'])

export type Gender = z.infer<typeof GenderEnum>
export type VisitType = z.infer<typeof VisitTypeEnum>
export type AppointmentType = z.infer<typeof AppointmentTypeEnum>
export type AppointmentStatus = z.infer<typeof AppointmentStatusEnum>

// =============================================================================
// PRIMITIVE VALIDATORS
// =============================================================================

/**
 * Phone number validation (Indian 10-digit format)
 * Accepts: 9876543210, +919876543210, +91 98765 43210, 98765-43210
 * Transforms to: 9876543210 (cleaned 10-digit format)
 */
export const PhoneSchema = z
  .string()
  .min(1, 'Phone number is required')
  .transform((val) => val.replace(/[\s\-\(\)\+]/g, '').replace(/^91/, ''))
  .refine((val) => /^\d{10}$/.test(val), {
    message: 'Phone number must be exactly 10 digits',
  })

/**
 * Email validation (optional field)
 */
export const EmailSchema = z
  .string()
  .email('Invalid email format')
  .optional()
  .or(z.literal(''))
  .transform((val) => (val === '' ? undefined : val))

/**
 * Age validation (0-150 years)
 * Uses z.coerce for string to number conversion
 */
export const AgeSchema = z.coerce
  .number({ message: 'Age must be a number' })
  .int('Age must be a whole number')
  .min(0, 'Age cannot be negative')
  .max(150, 'Age must be less than 150')

/**
 * Patient/Person name validation
 */
export const NameSchema = z
  .string()
  .min(1, 'Name is required')
  .max(100, 'Name must be less than 100 characters')
  .trim()

/**
 * Date-time validation for appointments
 * Ensures the date is valid and not in the past
 */
export const FutureDateTimeSchema = z
  .date()
  .refine((date) => !isNaN(date.getTime()), {
    message: 'Invalid date format',
  })
  .refine((date) => date >= new Date(), {
    message: 'Date cannot be in the past',
  })

/**
 * Date-time that can be in the past (for queries)
 */
export const DateTimeSchema = z
  .date()
  .refine((date) => !isNaN(date.getTime()), {
    message: 'Invalid date format',
  })

/**
 * Time string validation (HH:MM format)
 */
export const TimeStringSchema = z
  .string()
  .regex(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format (use HH:MM)')

/**
 * Date string validation (YYYY-MM-DD format)
 */
export const DateStringSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format (use YYYY-MM-DD)')

/**
 * UUID validation
 */
export const UUIDSchema = z.string().uuid('Invalid ID format')

/**
 * Complaint/Reason field
 */
export const ComplaintSchema = z
  .string()
  .min(1, 'Complaint/Reason for visit is required')
  .max(1000, 'Complaint must be less than 1000 characters')
  .trim()

/**
 * Optional text field (address, notes)
 */
export const OptionalTextSchema = z
  .string()
  .max(500, 'Text must be less than 500 characters')
  .optional()
  .or(z.literal(''))
  .transform((val) => (val === '' ? undefined : val))

/**
 * Doctor name validation
 */
export const DoctorSchema = z
  .string()
  .min(1, 'Doctor name is required')
  .max(100, 'Doctor name must be less than 100 characters')
  .default('Dr. Sarah Smith')

// =============================================================================
// ENTITY SCHEMAS
// =============================================================================

/**
 * Patient creation schema (new patient registration)
 */
export const CreatePatientSchema = z.object({
  name: NameSchema,
  phone: PhoneSchema,
  email: EmailSchema,
  age: AgeSchema,
  gender: GenderEnum,
  address: OptionalTextSchema,
})

export type CreatePatientInput = z.infer<typeof CreatePatientSchema>

/**
 * Patient update schema (partial updates allowed)
 */
export const UpdatePatientSchema = CreatePatientSchema.partial()

export type UpdatePatientInput = z.infer<typeof UpdatePatientSchema>

/**
 * Casepaper creation schema
 */
export const CreateCasepaperSchema = z.object({
  patientId: UUIDSchema,
  clinicId: UUIDSchema,
  complaint: ComplaintSchema,
  visitType: VisitTypeEnum.default('OPD'),
})

export type CreateCasepaperInput = z.infer<typeof CreateCasepaperSchema>

/**
 * Appointment creation schema
 */
export const CreateAppointmentSchema = z.object({
  date: FutureDateTimeSchema,
  type: AppointmentTypeEnum.default('CONSULTATION'),
  doctor: DoctorSchema.optional(),
  patientId: UUIDSchema,
  casepaperId: UUIDSchema,
  notes: OptionalTextSchema,
})

export type CreateAppointmentInput = z.infer<typeof CreateAppointmentSchema>

/**
 * Appointment reschedule schema
 */
export const RescheduleAppointmentSchema = z.object({
  appointmentId: UUIDSchema,
  newDate: FutureDateTimeSchema,
})

export type RescheduleAppointmentInput = z.infer<typeof RescheduleAppointmentSchema>

/**
 * Appointment status update schema
 */
export const UpdateAppointmentStatusSchema = z.object({
  appointmentId: UUIDSchema,
  status: AppointmentStatusEnum,
})

export type UpdateAppointmentStatusInput = z.infer<typeof UpdateAppointmentStatusSchema>

/**
 * Clinic settings schema
 */
export const ClinicSettingsSchema = z.object({
  defaultVisitType: VisitTypeEnum,
})

export type ClinicSettingsInput = z.infer<typeof ClinicSettingsSchema>

/**
 * Patient search schema
 */
export const PatientSearchSchema = z.object({
  query: z
    .string()
    .min(3, 'Search query must be at least 3 characters')
    .max(50, 'Search query must be less than 50 characters')
    .trim(),
})

export type PatientSearchInput = z.infer<typeof PatientSearchSchema>

// =============================================================================
// FORM DATA SCHEMAS (for server actions)
// =============================================================================

/**
 * Patient registration form (with appointment)
 * Used by createPatientAndCasepaper action
 */
export const PatientRegistrationFormSchema = z
  .object({
    // Patient fields (optional if patientId provided)
    patientId: z.string().optional(),
    name: z.string().optional(),
    phone: z.string().optional(),
    age: z.string().optional(),
    gender: z.string().optional(),
    email: z.string().optional(),
    address: z.string().optional(),

    // Casepaper fields
    complaint: ComplaintSchema,
    visitType: z.string().default('OPD'),

    // Appointment fields
    appointmentDate: DateStringSchema,
    appointmentTime: z.string().optional(),
    appointmentHour: z.string().optional(),
    appointmentMinute: z.string().optional(),
    doctor: z.string().optional(),
    appointmentType: z.string().optional(),
  })
  .refine(
    (data) => {
      // Either patientId OR all required patient fields must be present
      if (data.patientId) return true
      return !!(data.name && data.phone && data.age && data.gender)
    },
    {
      message: 'Missing required patient fields (name, phone, age, gender)',
      path: ['name'],
    }
  )
  .refine(
    (data) => {
      // Time must be provided either as single field or hour+minute
      return !!(data.appointmentTime || (data.appointmentHour && data.appointmentMinute))
    },
    {
      message: 'Please select appointment time',
      path: ['appointmentTime'],
    }
  )

export type PatientRegistrationFormInput = z.infer<typeof PatientRegistrationFormSchema>

/**
 * Book appointment form schema
 */
export const BookAppointmentFormSchema = z
  .object({
    patientId: z.string().optional(),
    patientName: z.string().optional(),
    date: DateStringSchema,
    time: TimeStringSchema,
    doctor: z.string().optional(),
    type: z.string().optional(),
  })
  .refine((data) => !!(data.patientId || data.patientName), {
    message: 'Either patient ID or patient name is required',
    path: ['patientId'],
  })

export type BookAppointmentFormInput = z.infer<typeof BookAppointmentFormSchema>

/**
 * Reschedule appointment form schema
 */
export const RescheduleAppointmentFormSchema = z
  .object({
    appointmentId: UUIDSchema,
    date: DateStringSchema,
    time: z.string().optional(),
    hour: z.string().optional(),
    minute: z.string().optional(),
  })
  .refine(
    (data) => {
      return !!(data.time || (data.hour && data.minute))
    },
    {
      message: 'Please select appointment time',
      path: ['time'],
    }
  )

export type RescheduleAppointmentFormInput = z.infer<typeof RescheduleAppointmentFormSchema>

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/**
 * Parse appointment type from various input formats
 */
export function parseAppointmentType(type: string | undefined | null): AppointmentType {
  if (!type) return 'CONSULTATION'

  const upperType = type.toUpperCase().replace(/[\s-]/g, '_')
  if (upperType === 'FOLLOW_UP') return 'FOLLOWUP'
  if (upperType === 'GENERAL') return 'GENERAL_CHECKUP'

  const result = AppointmentTypeEnum.safeParse(upperType)
  return result.success ? result.data : 'CONSULTATION'
}

/**
 * Parse gender from various input formats
 */
export function parseGender(gender: string | undefined | null): Gender | null {
  if (!gender) return null

  const result = GenderEnum.safeParse(gender.toUpperCase())
  return result.success ? result.data : null
}

/**
 * Parse visit type from various input formats
 */
export function parseVisitType(visitType: string | undefined | null): VisitType {
  if (!visitType) return 'OPD'

  const result = VisitTypeEnum.safeParse(visitType.toUpperCase())
  return result.success ? result.data : 'OPD'
}

/**
 * Extract and validate FormData into typed object
 */
export function parseFormData<T>(
  formData: FormData,
  schema: z.ZodSchema<T>
): { success: true; data: T } | { success: false; error: string; fieldErrors?: Record<string, string[]> } {
  const rawData: Record<string, unknown> = {}

  formData.forEach((value, key) => {
    rawData[key] = value
  })

  const result = schema.safeParse(rawData)

  if (!result.success) {
    const fieldErrors: Record<string, string[]> = {}
    result.error.issues.forEach((err) => {
      const path = err.path.join('.')
      if (!fieldErrors[path]) fieldErrors[path] = []
      fieldErrors[path].push(err.message)
    })

    // Return first error message for backward compatibility
    const firstError = result.error.issues[0]?.message || 'Validation failed'

    return { success: false, error: firstError, fieldErrors }
  }

  return { success: true, data: result.data }
}

/**
 * Combine date and time strings into Date object
 */
export function combineDateAndTime(dateStr: string, timeStr: string): Date | null {
  const combined = new Date(`${dateStr}T${timeStr}`)
  return isNaN(combined.getTime()) ? null : combined
}

/**
 * Format time string from hour and minute
 */
export function formatTime(hour: string | undefined, minute: string | undefined): string | null {
  if (!hour || !minute) return null
  return `${hour.padStart(2, '0')}:${minute.padStart(2, '0')}`
}
