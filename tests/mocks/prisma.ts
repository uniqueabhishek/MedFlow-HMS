/**
 * Prisma Mock for Testing
 *
 * Provides mock implementations of Prisma client methods for unit testing.
 */

import { vi } from 'vitest'

// =============================================================================
// MOCK DATA GENERATORS
// =============================================================================

export function createMockPatient(overrides = {}) {
  const now = new Date()
  return {
    id: 'patient-uuid-123',
    name: 'John Doe',
    phone: '9876543210',
    email: 'john@example.com',
    age: 30,
    gender: 'MALE',
    address: '123 Main St',
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
    ...overrides,
  }
}

export function createMockCasepaper(overrides = {}) {
  const now = new Date()
  return {
    id: 'casepaper-uuid-123',
    patientId: 'patient-uuid-123',
    clinicId: 'clinic-uuid-123',
    complaint: 'Headache',
    visitType: 'OPD',
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
    ...overrides,
  }
}

export function createMockAppointment(overrides = {}) {
  const now = new Date()
  const appointmentDate = new Date()
  appointmentDate.setDate(appointmentDate.getDate() + 1) // Tomorrow

  return {
    id: 'appointment-uuid-123',
    date: appointmentDate,
    notes: null,
    status: 'SCHEDULED',
    type: 'CONSULTATION',
    doctor: 'Dr. Sarah Smith',
    casepaperId: 'casepaper-uuid-123',
    patientId: 'patient-uuid-123',
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
    ...overrides,
  }
}

export function createMockClinic(overrides = {}) {
  const now = new Date()
  return {
    id: 'clinic-uuid-123',
    name: 'Test Clinic',
    address: 'Test Address',
    defaultVisitType: 'OPD',
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
    ...overrides,
  }
}

// =============================================================================
// MOCK PRISMA CLIENT
// =============================================================================

export const mockPrismaPatient = {
  findUnique: vi.fn(),
  findFirst: vi.fn(),
  findMany: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  upsert: vi.fn(),
  delete: vi.fn(),
  count: vi.fn(),
}

export const mockPrismaCasepaper = {
  findUnique: vi.fn(),
  findFirst: vi.fn(),
  findMany: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
}

export const mockPrismaAppointment = {
  findUnique: vi.fn(),
  findFirst: vi.fn(),
  findMany: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
}

export const mockPrismaClinic = {
  findUnique: vi.fn(),
  findFirst: vi.fn(),
  findMany: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
}

export const mockPrisma = {
  patient: mockPrismaPatient,
  casepaper: mockPrismaCasepaper,
  appointment: mockPrismaAppointment,
  clinic: mockPrismaClinic,
  $transaction: vi.fn((callback) => callback(mockPrisma)),
  $connect: vi.fn(),
  $disconnect: vi.fn(),
}

// =============================================================================
// MOCK SETUP HELPERS
// =============================================================================

export function resetAllMocks() {
  Object.values(mockPrismaPatient).forEach((fn) => fn.mockReset())
  Object.values(mockPrismaCasepaper).forEach((fn) => fn.mockReset())
  Object.values(mockPrismaAppointment).forEach((fn) => fn.mockReset())
  Object.values(mockPrismaClinic).forEach((fn) => fn.mockReset())
  mockPrisma.$transaction.mockReset()
  mockPrisma.$transaction.mockImplementation((callback) => callback(mockPrisma))
}

export function setupDefaultMocks() {
  // Default clinic exists
  mockPrismaClinic.findFirst.mockResolvedValue(createMockClinic())

  // No existing appointments by default
  mockPrismaAppointment.findFirst.mockResolvedValue(null)

  // Transaction passes through
  mockPrisma.$transaction.mockImplementation((callback) => callback(mockPrisma))
}

// =============================================================================
// FORM DATA HELPER
// =============================================================================

export function createFormData(data: Record<string, string>): FormData {
  const formData = new FormData()
  Object.entries(data).forEach(([key, value]) => {
    formData.append(key, value)
  })
  return formData
}
