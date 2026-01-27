/**
 * Test Data Fixtures for E2E Tests
 */

// =============================================================================
// PATIENT DATA
// =============================================================================

export const testPatients = {
  newPatient: {
    name: 'E2E Test Patient',
    phone: '9876543210',
    age: '35',
    gender: 'MALE',
    email: 'e2e.test@example.com',
    address: '123 Test Street',
    complaint: 'E2E Test Complaint - Headache',
  },

  followUpPatient: {
    name: 'Follow Up Patient',
    phone: '9876543211',
    age: '45',
    gender: 'FEMALE',
    email: 'followup@example.com',
    address: '456 Test Avenue',
    complaint: 'Follow-up visit',
  },
}

// =============================================================================
// APPOINTMENT DATA
// =============================================================================

export const testAppointments = {
  morning: {
    hour: '09',
    minute: '00',
    type: 'Consultation',
    doctor: 'Dr. Sarah Smith',
  },

  afternoon: {
    hour: '14',
    minute: '30',
    type: 'Follow-up',
    doctor: 'Dr. Sarah Smith',
  },

  emergency: {
    hour: '10',
    minute: '00',
    type: 'Emergency',
    doctor: 'Dr. Sarah Smith',
  },
}

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/**
 * Get tomorrow's date in YYYY-MM-DD format
 */
export function getTomorrowDate(): string {
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  return tomorrow.toISOString().split('T')[0]
}

/**
 * Get next week's date in YYYY-MM-DD format
 */
export function getNextWeekDate(): string {
  const nextWeek = new Date()
  nextWeek.setDate(nextWeek.getDate() + 7)
  return nextWeek.toISOString().split('T')[0]
}

/**
 * Generate unique patient phone number
 */
export function generateUniquePhone(): string {
  const timestamp = Date.now().toString().slice(-8)
  return `98${timestamp}`
}

/**
 * Generate unique patient name
 */
export function generateUniqueName(): string {
  const timestamp = Date.now()
  return `Test Patient ${timestamp}`
}
