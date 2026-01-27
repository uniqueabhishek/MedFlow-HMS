/**
 * Integration Tests for Patient Actions
 *
 * Tests the patient-related server actions including:
 * - Patient creation with casepaper
 * - Patient search functionality
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import {
  mockPrisma,
  resetAllMocks,
  setupDefaultMocks,
  createMockPatient,
  createMockCasepaper,
  createMockClinic,
  createFormData,
} from '../mocks/prisma'

// Mock the Prisma client
vi.mock('@/lib/prisma', () => ({
  prisma: mockPrisma,
}))

// Import after mocking
import { createPatientAndCasepaper, searchPatient } from '@/app/actions/patient'

describe('Patient Actions', () => {
  beforeEach(() => {
    resetAllMocks()
    setupDefaultMocks()
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  // ===========================================================================
  // CREATE PATIENT AND CASEPAPER TESTS
  // ===========================================================================

  describe('createPatientAndCasepaper', () => {
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    const tomorrowStr = tomorrow.toISOString().split('T')[0]

    const validNewPatientData = {
      name: 'John Doe',
      phone: '9876543210',
      age: '30',
      gender: 'MALE',
      email: 'john@example.com',
      address: '123 Main St',
      complaint: 'Headache',
      visitType: 'OPD',
      appointmentDate: tomorrowStr,
      appointmentTime: '10:00',
      doctor: 'Dr. Sarah Smith',
      appointmentType: 'Consultation',
    }

    describe('Validation', () => {
      it('should reject when complaint is missing', async () => {
        const formData = createFormData({
          ...validNewPatientData,
          complaint: '',
        })

        const result = await createPatientAndCasepaper(null, formData)

        expect(result.success).toBe(false)
        expect(result.message).toContain('required')
      })

      it('should reject when appointment date is missing', async () => {
        const formData = createFormData({
          ...validNewPatientData,
          appointmentDate: '',
        })

        const result = await createPatientAndCasepaper(null, formData)

        expect(result.success).toBe(false)
        expect(result.message).toContain('appointment date')
      })

      it('should reject when appointment time is missing', async () => {
        const formData = createFormData({
          ...validNewPatientData,
          appointmentTime: '',
        })

        const result = await createPatientAndCasepaper(null, formData)

        expect(result.success).toBe(false)
        expect(result.message).toContain('time')
      })

      it('should reject invalid phone number for new patient', async () => {
        const formData = createFormData({
          ...validNewPatientData,
          phone: '12345', // Invalid - too short
        })

        const result = await createPatientAndCasepaper(null, formData)

        expect(result.success).toBe(false)
        expect(result.message).toContain('10 digits')
      })

      it('should reject invalid age for new patient', async () => {
        const formData = createFormData({
          ...validNewPatientData,
          age: '200', // Invalid - too high
        })

        const result = await createPatientAndCasepaper(null, formData)

        expect(result.success).toBe(false)
        expect(result.message).toContain('Age')
      })

      it('should reject invalid gender for new patient', async () => {
        const formData = createFormData({
          ...validNewPatientData,
          gender: 'INVALID',
        })

        const result = await createPatientAndCasepaper(null, formData)

        expect(result.success).toBe(false)
        expect(result.message).toContain('gender')
      })

      it('should reject missing required fields for new patient', async () => {
        const formData = createFormData({
          complaint: 'Headache',
          appointmentDate: tomorrowStr,
          appointmentTime: '10:00',
          // Missing name, phone, age, gender
        })

        const result = await createPatientAndCasepaper(null, formData)

        expect(result.success).toBe(false)
        expect(result.message).toContain('Missing required fields')
      })
    })

    describe('New Patient Creation', () => {
      it('should create new patient with casepaper and appointment', async () => {
        const mockPatient = createMockPatient()
        const mockCasepaper = createMockCasepaper()
        const mockClinic = createMockClinic()

        // Setup transaction mock to return proper values
        mockPrisma.$transaction.mockImplementation(async (callback) => {
          const txMock = {
            clinic: { findFirst: vi.fn().mockResolvedValue(mockClinic), create: vi.fn() },
            patient: { upsert: vi.fn().mockResolvedValue(mockPatient), findUnique: vi.fn() },
            casepaper: { create: vi.fn().mockResolvedValue(mockCasepaper) },
            appointment: { findFirst: vi.fn().mockResolvedValue(null), create: vi.fn() },
          }
          return callback(txMock)
        })

        const formData = createFormData(validNewPatientData)
        const result = await createPatientAndCasepaper(null, formData)

        expect(result.success).toBe(true)
        expect(result.message).toContain('successfully')
        expect(result.data).toBeDefined()
        expect(result.data?.patientId).toBe(mockPatient.id)
        expect(result.data?.casepaperId).toBe(mockCasepaper.id)
        expect(result.data?.patientName).toBe(mockPatient.name)
      })

      it('should clean phone number with country code', async () => {
        const mockPatient = createMockPatient({ phone: '9876543210' })
        const mockCasepaper = createMockCasepaper()
        const mockClinic = createMockClinic()

        let capturedPhone = ''
        mockPrisma.$transaction.mockImplementation(async (callback) => {
          const txMock = {
            clinic: { findFirst: vi.fn().mockResolvedValue(mockClinic), create: vi.fn() },
            patient: {
              upsert: vi.fn().mockImplementation(({ where }) => {
                capturedPhone = where.phone
                return Promise.resolve(mockPatient)
              }),
              findUnique: vi.fn(),
            },
            casepaper: { create: vi.fn().mockResolvedValue(mockCasepaper) },
            appointment: { findFirst: vi.fn().mockResolvedValue(null), create: vi.fn() },
          }
          return callback(txMock)
        })

        const formData = createFormData({
          ...validNewPatientData,
          phone: '+919876543210', // With country code
        })

        await createPatientAndCasepaper(null, formData)
        expect(capturedPhone).toBe('9876543210')
      })
    })

    describe('Existing Patient', () => {
      it('should create casepaper for existing patient', async () => {
        const mockPatient = createMockPatient({ id: 'existing-patient-id' })
        const mockCasepaper = createMockCasepaper()
        const mockClinic = createMockClinic()

        mockPrisma.$transaction.mockImplementation(async (callback) => {
          const txMock = {
            clinic: { findFirst: vi.fn().mockResolvedValue(mockClinic), create: vi.fn() },
            patient: { findUnique: vi.fn().mockResolvedValue(mockPatient), upsert: vi.fn() },
            casepaper: { create: vi.fn().mockResolvedValue(mockCasepaper) },
            appointment: { findFirst: vi.fn().mockResolvedValue(null), create: vi.fn() },
          }
          return callback(txMock)
        })

        const formData = createFormData({
          patientId: 'existing-patient-id',
          complaint: 'Follow-up visit',
          appointmentDate: tomorrowStr,
          appointmentTime: '14:00',
        })

        const result = await createPatientAndCasepaper(null, formData)

        expect(result.success).toBe(true)
        expect(result.data?.patientId).toBe('existing-patient-id')
      })

      it('should fail if existing patient not found', async () => {
        mockPrisma.$transaction.mockImplementation(async (callback) => {
          const txMock = {
            clinic: { findFirst: vi.fn().mockResolvedValue(createMockClinic()), create: vi.fn() },
            patient: { findUnique: vi.fn().mockResolvedValue(null), upsert: vi.fn() },
            casepaper: { create: vi.fn() },
            appointment: { findFirst: vi.fn(), create: vi.fn() },
          }
          return callback(txMock)
        })

        const formData = createFormData({
          patientId: 'non-existent-id',
          complaint: 'Follow-up visit',
          appointmentDate: tomorrowStr,
          appointmentTime: '14:00',
        })

        const result = await createPatientAndCasepaper(null, formData)

        expect(result.success).toBe(false)
        expect(result.message).toContain('Patient not found')
      })
    })

    describe('Double Booking Prevention', () => {
      it('should prevent double booking at same time slot', async () => {
        const mockClinic = createMockClinic()
        const mockPatient = createMockPatient()
        const mockCasepaper = createMockCasepaper()
        const existingAppointment = { id: 'existing-appt' }

        mockPrisma.$transaction.mockImplementation(async (callback) => {
          const txMock = {
            clinic: { findFirst: vi.fn().mockResolvedValue(mockClinic), create: vi.fn() },
            patient: { upsert: vi.fn().mockResolvedValue(mockPatient), findUnique: vi.fn() },
            casepaper: { create: vi.fn().mockResolvedValue(mockCasepaper) },
            appointment: {
              findFirst: vi.fn().mockResolvedValue(existingAppointment),
              create: vi.fn(),
            },
          }
          return callback(txMock)
        })

        const formData = createFormData(validNewPatientData)
        const result = await createPatientAndCasepaper(null, formData)

        expect(result.success).toBe(false)
        expect(result.message).toContain('already booked')
      })
    })
  })

  // ===========================================================================
  // SEARCH PATIENT TESTS
  // ===========================================================================

  describe('searchPatient', () => {
    it('should return empty results for short queries', async () => {
      const result = await searchPatient('Jo')

      expect(result.success).toBe(true)
      expect(result.results).toEqual([])
    })

    it('should search patients by name', async () => {
      const mockPatients = [
        createMockPatient({ id: '1', name: 'John Doe', casepapers: [] }),
        createMockPatient({ id: '2', name: 'John Smith', casepapers: [] }),
      ]

      mockPrisma.casepaper.findMany.mockResolvedValue([])
      mockPrisma.patient.findMany.mockResolvedValue(mockPatients)

      const result = await searchPatient('John')

      expect(result.success).toBe(true)
      expect(result.results.length).toBe(2)
      expect(result.results[0].patient.name).toBe('John Doe')
    })

    it('should search patients by phone', async () => {
      const mockPatient = createMockPatient({
        id: '1',
        phone: '9876543210',
        casepapers: [],
      })

      mockPrisma.casepaper.findMany.mockResolvedValue([])
      mockPrisma.patient.findMany.mockResolvedValue([mockPatient])

      const result = await searchPatient('987654')

      expect(result.success).toBe(true)
      expect(result.results.length).toBe(1)
      expect(result.results[0].patient.phone).toBe('9876543210')
    })

    it('should search by casepaper ID', async () => {
      const mockPatient = createMockPatient({ id: '1', casepapers: [] })
      const mockCasepaper = createMockCasepaper({
        id: 'case-abc-123',
        patient: mockPatient,
      })

      mockPrisma.casepaper.findMany.mockResolvedValue([mockCasepaper])
      mockPrisma.patient.findMany.mockResolvedValue([])

      const result = await searchPatient('case-abc')

      expect(result.success).toBe(true)
      expect(result.results.length).toBe(1)
    })

    it('should deduplicate results', async () => {
      const mockPatient = createMockPatient({ id: '1', name: 'John Doe', casepapers: [] })

      // Same patient found in both casepaper and direct search
      mockPrisma.casepaper.findMany.mockResolvedValue([{ patient: mockPatient }])
      mockPrisma.patient.findMany.mockResolvedValue([mockPatient])

      const result = await searchPatient('John')

      expect(result.success).toBe(true)
      expect(result.results.length).toBe(1) // Deduplicated
    })

    it('should handle empty results', async () => {
      mockPrisma.casepaper.findMany.mockResolvedValue([])
      mockPrisma.patient.findMany.mockResolvedValue([])

      const result = await searchPatient('NonExistent')

      expect(result.success).toBe(true)
      expect(result.results).toEqual([])
    })

    it('should handle database errors gracefully', async () => {
      mockPrisma.casepaper.findMany.mockRejectedValue(new Error('Database connection failed'))

      const result = await searchPatient('John')

      expect(result.success).toBe(false)
      expect(result.results).toEqual([])
    })
  })
})
