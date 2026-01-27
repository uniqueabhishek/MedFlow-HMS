/**
 * Tests for Zod Validation Schemas
 * Note: Using Zod v4 which uses .issues instead of .errors
 */

import { describe, it, expect } from 'vitest'
import {
  PhoneSchema,
  EmailSchema,
  AgeSchema,
  NameSchema,
  ComplaintSchema,
  GenderEnum,
  VisitTypeEnum,
  AppointmentTypeEnum,
  AppointmentStatusEnum,
  CreatePatientSchema,
  PatientSearchSchema,
  parseAppointmentType,
  parseGender,
  parseVisitType,
  combineDateAndTime,
  formatTime,
} from '@/lib/validations'

// =============================================================================
// PHONE SCHEMA TESTS
// =============================================================================

describe('PhoneSchema', () => {
  it('should accept valid 10-digit phone numbers', () => {
    const result = PhoneSchema.safeParse('9876543210')
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data).toBe('9876543210')
    }
  })

  it('should clean phone numbers with country code', () => {
    const result = PhoneSchema.safeParse('+919876543210')
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data).toBe('9876543210')
    }
  })

  it('should clean phone numbers with spaces and dashes', () => {
    const result = PhoneSchema.safeParse('98765-43210')
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data).toBe('9876543210')
    }
  })

  it('should clean phone numbers with parentheses', () => {
    const result = PhoneSchema.safeParse('(987) 654-3210')
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data).toBe('9876543210')
    }
  })

  it('should reject phone numbers with less than 10 digits', () => {
    const result = PhoneSchema.safeParse('98765432')
    expect(result.success).toBe(false)
  })

  it('should reject phone numbers with more than 10 digits', () => {
    const result = PhoneSchema.safeParse('98765432101')
    expect(result.success).toBe(false)
  })

  it('should reject phone numbers with letters', () => {
    const result = PhoneSchema.safeParse('9876abc210')
    expect(result.success).toBe(false)
  })

  it('should reject empty phone numbers', () => {
    const result = PhoneSchema.safeParse('')
    expect(result.success).toBe(false)
  })
})

// =============================================================================
// EMAIL SCHEMA TESTS
// =============================================================================

describe('EmailSchema', () => {
  it('should accept valid emails', () => {
    const result = EmailSchema.safeParse('test@example.com')
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data).toBe('test@example.com')
    }
  })

  it('should accept emails with subdomains', () => {
    const result = EmailSchema.safeParse('user@mail.example.com')
    expect(result.success).toBe(true)
  })

  it('should accept emails with plus sign', () => {
    const result = EmailSchema.safeParse('user+tag@example.com')
    expect(result.success).toBe(true)
  })

  it('should transform empty string to undefined', () => {
    const result = EmailSchema.safeParse('')
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data).toBeUndefined()
    }
  })

  it('should accept undefined', () => {
    const result = EmailSchema.safeParse(undefined)
    expect(result.success).toBe(true)
  })

  it('should reject invalid email formats', () => {
    const invalidEmails = ['notanemail', 'missing@domain', '@nodomain.com', 'spaces @email.com']

    invalidEmails.forEach((email) => {
      const result = EmailSchema.safeParse(email)
      expect(result.success).toBe(false)
    })
  })
})

// =============================================================================
// AGE SCHEMA TESTS
// =============================================================================

describe('AgeSchema', () => {
  it('should accept valid ages', () => {
    const validAges = [0, 1, 25, 50, 100, 150]
    validAges.forEach((age) => {
      const result = AgeSchema.safeParse(age)
      expect(result.success).toBe(true)
    })
  })

  it('should coerce string to number', () => {
    const result = AgeSchema.safeParse('25')
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data).toBe(25)
    }
  })

  it('should reject negative ages', () => {
    const result = AgeSchema.safeParse(-1)
    expect(result.success).toBe(false)
  })

  it('should reject ages over 150', () => {
    const result = AgeSchema.safeParse(151)
    expect(result.success).toBe(false)
  })

  it('should reject non-integer ages', () => {
    const result = AgeSchema.safeParse(25.5)
    expect(result.success).toBe(false)
  })

  it('should reject non-numeric values', () => {
    const result = AgeSchema.safeParse('not a number')
    expect(result.success).toBe(false)
  })
})

// =============================================================================
// NAME SCHEMA TESTS
// =============================================================================

describe('NameSchema', () => {
  it('should accept valid names', () => {
    const result = NameSchema.safeParse('John Doe')
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data).toBe('John Doe')
    }
  })

  it('should trim whitespace', () => {
    const result = NameSchema.safeParse('  John Doe  ')
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data).toBe('John Doe')
    }
  })

  it('should reject empty names', () => {
    const result = NameSchema.safeParse('')
    expect(result.success).toBe(false)
  })

  it('should reject names longer than 100 characters', () => {
    const longName = 'A'.repeat(101)
    const result = NameSchema.safeParse(longName)
    expect(result.success).toBe(false)
  })

  it('should accept names at boundary (100 characters)', () => {
    const maxName = 'A'.repeat(100)
    const result = NameSchema.safeParse(maxName)
    expect(result.success).toBe(true)
  })
})

// =============================================================================
// COMPLAINT SCHEMA TESTS
// =============================================================================

describe('ComplaintSchema', () => {
  it('should accept valid complaints', () => {
    const result = ComplaintSchema.safeParse('Headache and fever')
    expect(result.success).toBe(true)
  })

  it('should trim whitespace', () => {
    const result = ComplaintSchema.safeParse('  Headache  ')
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data).toBe('Headache')
    }
  })

  it('should reject empty complaints', () => {
    const result = ComplaintSchema.safeParse('')
    expect(result.success).toBe(false)
  })

  it('should reject complaints over 1000 characters', () => {
    const longComplaint = 'A'.repeat(1001)
    const result = ComplaintSchema.safeParse(longComplaint)
    expect(result.success).toBe(false)
  })
})

// =============================================================================
// ENUM TESTS
// =============================================================================

describe('GenderEnum', () => {
  it('should accept valid genders', () => {
    const validGenders = ['MALE', 'FEMALE', 'OTHER']
    validGenders.forEach((gender) => {
      const result = GenderEnum.safeParse(gender)
      expect(result.success).toBe(true)
    })
  })

  it('should reject invalid genders', () => {
    const result = GenderEnum.safeParse('UNKNOWN')
    expect(result.success).toBe(false)
  })
})

describe('VisitTypeEnum', () => {
  it('should accept valid visit types', () => {
    expect(VisitTypeEnum.safeParse('OPD').success).toBe(true)
    expect(VisitTypeEnum.safeParse('IPD').success).toBe(true)
  })

  it('should reject invalid visit types', () => {
    expect(VisitTypeEnum.safeParse('OUTPATIENT').success).toBe(false)
  })
})

describe('AppointmentTypeEnum', () => {
  it('should accept all valid appointment types', () => {
    const validTypes = ['CONSULTATION', 'FOLLOWUP', 'GENERAL_CHECKUP', 'EMERGENCY']
    validTypes.forEach((type) => {
      expect(AppointmentTypeEnum.safeParse(type).success).toBe(true)
    })
  })
})

describe('AppointmentStatusEnum', () => {
  it('should accept all valid appointment statuses', () => {
    const validStatuses = ['SCHEDULED', 'WAITING', 'COMPLETED', 'CANCELLED']
    validStatuses.forEach((status) => {
      expect(AppointmentStatusEnum.safeParse(status).success).toBe(true)
    })
  })
})

// =============================================================================
// CREATE PATIENT SCHEMA TESTS
// =============================================================================

describe('CreatePatientSchema', () => {
  it('should accept valid patient data', () => {
    const validPatient = {
      name: 'John Doe',
      phone: '9876543210',
      age: 30,
      gender: 'MALE',
    }
    const result = CreatePatientSchema.safeParse(validPatient)
    expect(result.success).toBe(true)
  })

  it('should accept patient with all optional fields', () => {
    const validPatient = {
      name: 'Jane Doe',
      phone: '9876543210',
      age: 25,
      gender: 'FEMALE',
      email: 'jane@example.com',
      address: '123 Main St',
    }
    const result = CreatePatientSchema.safeParse(validPatient)
    expect(result.success).toBe(true)
  })

  it('should reject patient without required fields', () => {
    const invalidPatient = {
      name: 'John Doe',
      // missing phone, age, gender
    }
    const result = CreatePatientSchema.safeParse(invalidPatient)
    expect(result.success).toBe(false)
  })
})

// =============================================================================
// PATIENT SEARCH SCHEMA TESTS
// =============================================================================

describe('PatientSearchSchema', () => {
  it('should accept valid search queries', () => {
    const result = PatientSearchSchema.safeParse({ query: 'John' })
    expect(result.success).toBe(true)
  })

  it('should reject queries shorter than 3 characters', () => {
    const result = PatientSearchSchema.safeParse({ query: 'Jo' })
    expect(result.success).toBe(false)
  })

  it('should reject queries longer than 50 characters', () => {
    const longQuery = 'A'.repeat(51)
    const result = PatientSearchSchema.safeParse({ query: longQuery })
    expect(result.success).toBe(false)
  })

  it('should trim whitespace', () => {
    const result = PatientSearchSchema.safeParse({ query: '  John  ' })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.query).toBe('John')
    }
  })
})

// =============================================================================
// HELPER FUNCTION TESTS
// =============================================================================

describe('parseAppointmentType', () => {
  it('should parse valid appointment types', () => {
    expect(parseAppointmentType('CONSULTATION')).toBe('CONSULTATION')
    expect(parseAppointmentType('FOLLOWUP')).toBe('FOLLOWUP')
    expect(parseAppointmentType('GENERAL_CHECKUP')).toBe('GENERAL_CHECKUP')
    expect(parseAppointmentType('EMERGENCY')).toBe('EMERGENCY')
  })

  it('should handle variations', () => {
    expect(parseAppointmentType('follow-up')).toBe('FOLLOWUP')
    expect(parseAppointmentType('FOLLOW_UP')).toBe('FOLLOWUP')
    expect(parseAppointmentType('general')).toBe('GENERAL_CHECKUP')
  })

  it('should default to CONSULTATION for invalid types', () => {
    expect(parseAppointmentType('INVALID')).toBe('CONSULTATION')
    expect(parseAppointmentType('')).toBe('CONSULTATION')
    expect(parseAppointmentType(null)).toBe('CONSULTATION')
    expect(parseAppointmentType(undefined)).toBe('CONSULTATION')
  })
})

describe('parseGender', () => {
  it('should parse valid genders', () => {
    expect(parseGender('MALE')).toBe('MALE')
    expect(parseGender('male')).toBe('MALE')
    expect(parseGender('Female')).toBe('FEMALE')
    expect(parseGender('OTHER')).toBe('OTHER')
  })

  it('should return null for invalid genders', () => {
    expect(parseGender('INVALID')).toBeNull()
    expect(parseGender('')).toBeNull()
    expect(parseGender(null)).toBeNull()
    expect(parseGender(undefined)).toBeNull()
  })
})

describe('parseVisitType', () => {
  it('should parse valid visit types', () => {
    expect(parseVisitType('OPD')).toBe('OPD')
    expect(parseVisitType('opd')).toBe('OPD')
    expect(parseVisitType('IPD')).toBe('IPD')
  })

  it('should default to OPD for invalid types', () => {
    expect(parseVisitType('INVALID')).toBe('OPD')
    expect(parseVisitType('')).toBe('OPD')
    expect(parseVisitType(null)).toBe('OPD')
    expect(parseVisitType(undefined)).toBe('OPD')
  })
})

describe('combineDateAndTime', () => {
  it('should combine valid date and time strings', () => {
    const result = combineDateAndTime('2024-01-15', '10:30')
    expect(result).toBeInstanceOf(Date)
    expect(result?.getFullYear()).toBe(2024)
    expect(result?.getMonth()).toBe(0) // January
    expect(result?.getDate()).toBe(15)
    expect(result?.getHours()).toBe(10)
    expect(result?.getMinutes()).toBe(30)
  })

  it('should return null for invalid date', () => {
    const result = combineDateAndTime('invalid', '10:30')
    expect(result).toBeNull()
  })

  it('should return null for invalid time', () => {
    const result = combineDateAndTime('2024-01-15', 'invalid')
    expect(result).toBeNull()
  })
})

describe('formatTime', () => {
  it('should format hour and minute to time string', () => {
    expect(formatTime('9', '30')).toBe('09:30')
    expect(formatTime('10', '05')).toBe('10:05')
    expect(formatTime('14', '00')).toBe('14:00')
  })

  it('should return null for missing hour', () => {
    expect(formatTime(undefined, '30')).toBeNull()
  })

  it('should return null for missing minute', () => {
    expect(formatTime('10', undefined)).toBeNull()
  })
})
