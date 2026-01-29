/**
 * Shared appointment validation utilities
 *
 * This module provides consistent double-booking validation
 * across all appointment-related operations.
 */

import { prisma } from '@/lib/prisma'

// =============================================================================
// TYPES
// =============================================================================

export interface ConflictCheckParams {
    date: Date
    doctor: string | null
    patientId: string
    excludeAppointmentId?: string
}

export interface ConflictCheckResult {
    hasConflict: boolean
    conflictType?: 'doctor_slot' | 'patient_window'
    message?: string
    conflictingTime?: string
}

// =============================================================================
// CONSTANTS
// =============================================================================

/**
 * Time window (in milliseconds) to prevent same patient from having
 * multiple appointments too close together.
 */
export const PATIENT_APPOINTMENT_WINDOW_MS = 60 * 60 * 1000 // 1 hour

// =============================================================================
// VALIDATION FUNCTIONS
// =============================================================================

/**
 * Checks for appointment conflicts using both validation rules:
 * 1. Doctor slot conflict: Same doctor cannot have two appointments at exact same time
 * 2. Patient window conflict: Same patient cannot have appointments within 1 hour of each other
 *
 * @param params - The parameters for conflict checking
 * @param tx - Optional Prisma transaction client (for atomic operations)
 * @returns ConflictCheckResult indicating if there's a conflict and details
 */
export async function checkAppointmentConflicts(
    params: ConflictCheckParams,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    tx?: any
): Promise<ConflictCheckResult> {
    const db = tx || prisma
    const { date, doctor, patientId, excludeAppointmentId } = params

    // Build base exclusion filter
    const baseExclude = excludeAppointmentId
        ? { id: { not: excludeAppointmentId } }
        : {}

    // ==========================================================================
    // Check 1: Doctor slot conflict (exact time + same doctor)
    // ==========================================================================
    const doctorSlotConflict = await db.appointment.findFirst({
        where: {
            ...baseExclude,
            date: date,
            doctor: doctor,
            status: { not: 'CANCELLED' },
            deletedAt: null,
        },
    })

    if (doctorSlotConflict) {
        return {
            hasConflict: true,
            conflictType: 'doctor_slot',
            message: 'This time slot is already booked for the selected doctor.',
        }
    }

    // ==========================================================================
    // Check 2: Patient window conflict (same patient within 1 hour)
    // ==========================================================================
    const windowStart = new Date(date.getTime() - PATIENT_APPOINTMENT_WINDOW_MS)
    const windowEnd = new Date(date.getTime() + PATIENT_APPOINTMENT_WINDOW_MS)

    const patientWindowConflict = await db.appointment.findFirst({
        where: {
            ...baseExclude,
            patientId: patientId,
            date: { gte: windowStart, lte: windowEnd },
            status: { in: ['SCHEDULED', 'WAITING'] },
            deletedAt: null,
        },
    })

    if (patientWindowConflict) {
        const conflictTime = patientWindowConflict.date.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
        })
        return {
            hasConflict: true,
            conflictType: 'patient_window',
            message: `Patient already has an appointment at ${conflictTime}. Please choose a time at least 1 hour apart.`,
            conflictingTime: conflictTime,
        }
    }

    // No conflicts found
    return { hasConflict: false }
}

/**
 * Validates that appointment date is not in the past
 * @param date - The appointment date to validate
 * @returns Error message if invalid, null if valid
 */
export function validateAppointmentNotInPast(date: Date): string | null {
    const now = new Date()
    if (date < now) {
        return 'Cannot book appointments in the past'
    }
    return null
}

/**
 * Validates appointment date format
 * @param date - The date to validate
 * @returns Error message if invalid, null if valid
 */
export function validateAppointmentDate(date: Date): string | null {
    if (isNaN(date.getTime())) {
        return 'Invalid date or time format'
    }
    return null
}
