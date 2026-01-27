/**
 * Integration Tests for Appointment Actions
 *
 * Tests the appointment-related server actions including:
 * - Booking appointments
 * - Rescheduling appointments
 * - Getting day appointments
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import {
  mockPrisma,
  resetAllMocks,
  setupDefaultMocks,
  createMockPatient,
  createMockCasepaper,
  createMockAppointment,
  createMockClinic,
  createFormData,
} from '../mocks/prisma'

// Mock the Prisma client
vi.mock('@/lib/prisma', () => ({
  prisma: mockPrisma,
}))

// Import after mocking
import {
  bookAppointment,
  rescheduleAppointmentAction,
  rescheduleAppointment,
  getDayAppointments,
  getMonthAppointmentCounts,
} from '@/app/actions/appointment'

describe('Appointment Actions', () => {
  beforeEach(() => {
    resetAllMocks()
    setupDefaultMocks()
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  // ===========================================================================
  // BOOK APPOINTMENT TESTS
  // ===========================================================================

  describe('bookAppointment', () => {
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    const tomorrowStr = tomorrow.toISOString().split('T')[0]

    describe('Validation', () => {
      it('should reject when patient identifier is missing', async () => {
        const formData = createFormData({
          date: tomorrowStr,
          time: '10:00',
          type: 'Consultation',
        })

        const result = await bookAppointment(null, formData)

        expect(result.success).toBe(false)
        expect(result.message).toContain('Missing required fields')
      })

      it('should reject when date is missing', async () => {
        const formData = createFormData({
          patientId: 'patient-123',
          time: '10:00',
          type: 'Consultation',
        })

        const result = await bookAppointment(null, formData)

        expect(result.success).toBe(false)
        expect(result.message).toContain('Missing required fields')
      })

      it('should reject when time is missing', async () => {
        const formData = createFormData({
          patientId: 'patient-123',
          date: tomorrowStr,
          type: 'Consultation',
        })

        const result = await bookAppointment(null, formData)

        expect(result.success).toBe(false)
        expect(result.message).toContain('Missing required fields')
      })

      it('should reject appointments in the past', async () => {
        const yesterday = new Date()
        yesterday.setDate(yesterday.getDate() - 1)

        const formData = createFormData({
          patientId: 'patient-123',
          date: yesterday.toISOString().split('T')[0],
          time: '10:00',
          type: 'Consultation',
        })

        mockPrisma.patient.findUnique.mockResolvedValue(createMockPatient())

        const result = await bookAppointment(null, formData)

        expect(result.success).toBe(false)
        expect(result.message).toContain('past')
      })

      it('should reject invalid date format', async () => {
        const formData = createFormData({
          patientId: 'patient-123',
          date: 'invalid-date',
          time: '10:00',
          type: 'Consultation',
        })

        const result = await bookAppointment(null, formData)

        expect(result.success).toBe(false)
        expect(result.message).toContain('Invalid date')
      })
    })

    describe('Patient Lookup', () => {
      it('should find patient by ID', async () => {
        const mockPatient = createMockPatient({ id: 'patient-123' })
        const mockCasepaper = createMockCasepaper()

        mockPrisma.patient.findUnique.mockResolvedValue(mockPatient)
        mockPrisma.appointment.findFirst.mockResolvedValue(null)

        mockPrisma.$transaction.mockImplementation(async (callback) => {
          const txMock = {
            casepaper: { findFirst: vi.fn().mockResolvedValue(mockCasepaper) },
            clinic: { findFirst: vi.fn().mockResolvedValue(createMockClinic()) },
            appointment: { create: vi.fn() },
          }
          return callback(txMock)
        })

        const formData = createFormData({
          patientId: 'patient-123',
          date: tomorrowStr,
          time: '10:00',
          type: 'Consultation',
        })

        const result = await bookAppointment(null, formData)

        expect(result.success).toBe(true)
        expect(mockPrisma.patient.findUnique).toHaveBeenCalledWith(
          expect.objectContaining({
            where: { id: 'patient-123', deletedAt: null },
          })
        )
      })

      it('should fallback to name lookup when no ID provided', async () => {
        const mockPatient = createMockPatient({ name: 'John Doe' })
        const mockCasepaper = createMockCasepaper()

        mockPrisma.patient.findFirst.mockResolvedValue(mockPatient)
        mockPrisma.patient.count.mockResolvedValue(1)
        mockPrisma.appointment.findFirst.mockResolvedValue(null)

        mockPrisma.$transaction.mockImplementation(async (callback) => {
          const txMock = {
            casepaper: { findFirst: vi.fn().mockResolvedValue(mockCasepaper) },
            clinic: { findFirst: vi.fn().mockResolvedValue(createMockClinic()) },
            appointment: { create: vi.fn() },
          }
          return callback(txMock)
        })

        const formData = createFormData({
          patientName: 'John Doe',
          date: tomorrowStr,
          time: '10:00',
          type: 'Consultation',
        })

        const result = await bookAppointment(null, formData)

        expect(result.success).toBe(true)
      })

      it('should reject when multiple patients have same name', async () => {
        mockPrisma.patient.findFirst.mockResolvedValue(createMockPatient())
        mockPrisma.patient.count.mockResolvedValue(2) // Multiple patients

        const formData = createFormData({
          patientName: 'John Doe',
          date: tomorrowStr,
          time: '10:00',
          type: 'Consultation',
        })

        const result = await bookAppointment(null, formData)

        expect(result.success).toBe(false)
        expect(result.message).toContain('Multiple patients')
      })

      it('should reject when patient not found', async () => {
        mockPrisma.patient.findUnique.mockResolvedValue(null)

        const formData = createFormData({
          patientId: 'non-existent',
          date: tomorrowStr,
          time: '10:00',
          type: 'Consultation',
        })

        const result = await bookAppointment(null, formData)

        expect(result.success).toBe(false)
        expect(result.message).toContain('not found')
      })
    })

    describe('Duplicate Prevention', () => {
      it('should prevent booking within 1 hour of existing appointment', async () => {
        const mockPatient = createMockPatient()
        const existingAppointment = createMockAppointment({
          date: new Date(`${tomorrowStr}T09:30`),
        })

        mockPrisma.patient.findUnique.mockResolvedValue(mockPatient)
        mockPrisma.appointment.findFirst.mockResolvedValue(existingAppointment)

        const formData = createFormData({
          patientId: 'patient-123',
          date: tomorrowStr,
          time: '10:00', // Within 1 hour of 09:30
          type: 'Consultation',
        })

        const result = await bookAppointment(null, formData)

        expect(result.success).toBe(false)
        expect(result.message).toContain('already has an appointment')
      })
    })
  })

  // ===========================================================================
  // RESCHEDULE APPOINTMENT TESTS
  // ===========================================================================

  describe('rescheduleAppointment', () => {
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    tomorrow.setHours(14, 0, 0, 0)

    describe('Validation', () => {
      it('should reject invalid date', async () => {
        const result = await rescheduleAppointment('appt-123', new Date('invalid'))

        expect(result.success).toBe(false)
        expect(result.message).toContain('Invalid date')
      })

      it('should reject rescheduling to past', async () => {
        const yesterday = new Date()
        yesterday.setDate(yesterday.getDate() - 1)

        const result = await rescheduleAppointment('appt-123', yesterday)

        expect(result.success).toBe(false)
        expect(result.message).toContain('past')
      })
    })

    describe('Appointment Lookup', () => {
      it('should reject when appointment not found', async () => {
        mockPrisma.appointment.findUnique.mockResolvedValue(null)

        const result = await rescheduleAppointment('non-existent', tomorrow)

        expect(result.success).toBe(false)
        expect(result.message).toContain('not found')
      })

      it('should reject when appointment is deleted', async () => {
        const deletedAppointment = createMockAppointment({
          deletedAt: new Date(),
        })
        mockPrisma.appointment.findUnique.mockResolvedValue(deletedAppointment)

        const result = await rescheduleAppointment('appt-123', tomorrow)

        expect(result.success).toBe(false)
        expect(result.message).toContain('not found')
      })

      it('should reject when patient is deleted', async () => {
        const appointmentWithDeletedPatient = createMockAppointment({
          patient: createMockPatient({ deletedAt: new Date() }),
        })
        mockPrisma.appointment.findUnique.mockResolvedValue(appointmentWithDeletedPatient)

        const result = await rescheduleAppointment('appt-123', tomorrow)

        expect(result.success).toBe(false)
        expect(result.message).toContain('patient record deleted')
      })
    })

    describe('Conflict Prevention', () => {
      it('should prevent double booking same doctor at same time', async () => {
        const existingAppointment = createMockAppointment({
          id: 'appt-123',
          doctor: 'Dr. Sarah Smith',
          patient: createMockPatient(),
        })
        const conflictingAppointment = createMockAppointment({
          id: 'appt-456',
          doctor: 'Dr. Sarah Smith',
        })

        mockPrisma.appointment.findUnique.mockResolvedValue(existingAppointment)
        mockPrisma.appointment.findFirst
          .mockResolvedValueOnce(conflictingAppointment) // First call: exact match
          .mockResolvedValueOnce(null) // Second call: time window

        const result = await rescheduleAppointment('appt-123', tomorrow)

        expect(result.success).toBe(false)
        expect(result.message).toContain('already booked')
      })

      it('should prevent patient having multiple appointments within 1 hour', async () => {
        const existingAppointment = createMockAppointment({
          id: 'appt-123',
          patient: createMockPatient(),
        })
        const conflictingAppointment = createMockAppointment({
          id: 'appt-456',
          patientId: existingAppointment.patientId,
        })

        mockPrisma.appointment.findUnique.mockResolvedValue(existingAppointment)
        mockPrisma.appointment.findFirst
          .mockResolvedValueOnce(null) // First call: exact match
          .mockResolvedValueOnce(conflictingAppointment) // Second call: time window

        const result = await rescheduleAppointment('appt-123', tomorrow)

        expect(result.success).toBe(false)
        expect(result.message).toContain('already has an appointment')
      })
    })

    describe('Successful Reschedule', () => {
      it('should successfully reschedule appointment', async () => {
        const existingAppointment = createMockAppointment({
          id: 'appt-123',
          patient: createMockPatient(),
        })

        mockPrisma.appointment.findUnique.mockResolvedValue(existingAppointment)
        mockPrisma.appointment.findFirst.mockResolvedValue(null) // No conflicts
        mockPrisma.appointment.update.mockResolvedValue({
          ...existingAppointment,
          date: tomorrow,
        })

        const result = await rescheduleAppointment('appt-123', tomorrow)

        expect(result.success).toBe(true)
        expect(result.message).toContain('successfully')
        expect(mockPrisma.appointment.update).toHaveBeenCalledWith({
          where: { id: 'appt-123' },
          data: { date: tomorrow, status: 'SCHEDULED' },
        })
      })
    })
  })

  describe('rescheduleAppointmentAction', () => {
    it('should reject when appointment ID is missing', async () => {
      const tomorrow = new Date()
      tomorrow.setDate(tomorrow.getDate() + 1)

      const formData = createFormData({
        date: tomorrow.toISOString().split('T')[0],
        time: '10:00',
      })

      const result = await rescheduleAppointmentAction(null, formData)

      expect(result.success).toBe(false)
      expect(result.message).toContain('Missing required fields')
    })

    it('should accept hour and minute separately', async () => {
      const tomorrow = new Date()
      tomorrow.setDate(tomorrow.getDate() + 1)

      const existingAppointment = createMockAppointment({
        id: 'appt-123',
        patient: createMockPatient(),
      })

      mockPrisma.appointment.findUnique.mockResolvedValue(existingAppointment)
      mockPrisma.appointment.findFirst.mockResolvedValue(null)
      mockPrisma.appointment.update.mockResolvedValue(existingAppointment)

      const formData = createFormData({
        appointmentId: 'appt-123',
        date: tomorrow.toISOString().split('T')[0],
        hour: '10',
        minute: '30',
      })

      const result = await rescheduleAppointmentAction(null, formData)

      expect(result.success).toBe(true)
    })
  })

  // ===========================================================================
  // GET DAY APPOINTMENTS TESTS
  // ===========================================================================

  describe('getDayAppointments', () => {
    it('should return appointments for the given day', async () => {
      const today = new Date()
      const mockAppointments = [
        {
          ...createMockAppointment({ id: '1', date: new Date(today.setHours(9, 0)) }),
          patient: createMockPatient({ name: 'John Doe' }),
        },
        {
          ...createMockAppointment({ id: '2', date: new Date(today.setHours(10, 0)) }),
          patient: createMockPatient({ name: 'Jane Doe' }),
        },
      ]

      mockPrisma.appointment.findMany.mockResolvedValue(mockAppointments)

      const result = await getDayAppointments(new Date())

      expect(result.length).toBe(2)
      expect(result[0].name).toBe('John Doe')
      expect(result[1].name).toBe('Jane Doe')
    })

    it('should return empty array when no appointments', async () => {
      mockPrisma.appointment.findMany.mockResolvedValue([])

      const result = await getDayAppointments(new Date())

      expect(result).toEqual([])
    })

    it('should include appointment details in correct format', async () => {
      const apptDate = new Date()
      apptDate.setHours(14, 30, 0, 0)

      const mockAppointments = [
        {
          ...createMockAppointment({
            id: '1',
            date: apptDate,
            type: 'CONSULTATION',
            status: 'SCHEDULED',
            doctor: 'Dr. Smith',
          }),
          patient: createMockPatient({ name: 'Test Patient' }),
        },
      ]

      mockPrisma.appointment.findMany.mockResolvedValue(mockAppointments)

      const result = await getDayAppointments(new Date())

      expect(result[0]).toEqual(
        expect.objectContaining({
          id: '1',
          name: 'Test Patient',
          type: 'CONSULTATION',
          status: 'SCHEDULED',
          doctor: 'Dr. Smith',
        })
      )
    })
  })

  // ===========================================================================
  // GET MONTH APPOINTMENT COUNTS TESTS
  // ===========================================================================

  describe('getMonthAppointmentCounts', () => {
    it('should return counts grouped by day', async () => {
      const mockAppointments = [
        { date: new Date(2024, 0, 5, 9, 0), status: 'SCHEDULED' },
        { date: new Date(2024, 0, 5, 10, 0), status: 'WAITING' },
        { date: new Date(2024, 0, 5, 11, 0), status: 'COMPLETED' },
        { date: new Date(2024, 0, 10, 9, 0), status: 'COMPLETED' },
      ]

      mockPrisma.appointment.findMany.mockResolvedValue(mockAppointments)

      const result = await getMonthAppointmentCounts(2024, 0)

      expect(result[5]).toEqual({ total: 3, waiting: 2, completed: 1 })
      expect(result[10]).toEqual({ total: 1, waiting: 0, completed: 1 })
    })

    it('should return empty object when no appointments', async () => {
      mockPrisma.appointment.findMany.mockResolvedValue([])

      const result = await getMonthAppointmentCounts(2024, 0)

      expect(result).toEqual({})
    })
  })
})
