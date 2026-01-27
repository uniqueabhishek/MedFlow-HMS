'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import {
  parseAppointmentType,
  AppointmentStatusEnum,
  AppointmentTypeEnum,
  type AppointmentType,
  type AppointmentStatus,
} from '@/lib/validations'
import { createActionLogger, getPrismaErrorMessage } from '@/lib/logger'

// =============================================================================
// TYPES
// =============================================================================

export type AppointmentState = {
  success: boolean
  message: string
}

export type AppointmentListItem = {
  id: string
  time: string
  name: string
  type: string
  doctor: string
  status: string
  date: Date
}

export type AppointmentCounts = Record<
  number,
  { total: number; waiting: number; completed: number }
>

// =============================================================================
// BOOK APPOINTMENT
// =============================================================================

export async function bookAppointment(
  prevState: AppointmentState | null,
  formData: FormData
): Promise<AppointmentState> {
  const log = createActionLogger('bookAppointment')

  try {
    // Extract form data
    const patientId = formData.get('patientId') as string
    const patientName = formData.get('patientName') as string
    const dateStr = formData.get('date') as string
    const timeStr = formData.get('time') as string
    const doctor = formData.get('doctor') as string
    const typeStr = formData.get('type') as string

    log.start({ patientId, patientName, dateStr })

    // Validate required fields
    if ((!patientId && !patientName) || !dateStr || !timeStr) {
      return { success: false, message: 'Missing required fields' }
    }

    // Validate date format
    const date = new Date(`${dateStr}T${timeStr}`)
    if (isNaN(date.getTime())) {
      return { success: false, message: 'Invalid date or time format' }
    }

    // Prevent booking in the past
    const now = new Date()
    if (date < now) {
      return { success: false, message: 'Cannot book appointments in the past' }
    }

    // Parse appointment type
    const type = parseAppointmentType(typeStr || 'Consultation')

    // Find patient
    let patient
    if (patientId) {
      patient = await prisma.patient.findUnique({
        where: { id: patientId, deletedAt: null },
      })
    } else {
      // Fallback to name-based lookup
      patient = await prisma.patient.findFirst({
        where: { name: patientName, deletedAt: null },
      })

      // Check for duplicates
      const duplicateCount = await prisma.patient.count({
        where: { name: patientName, deletedAt: null },
      })

      if (duplicateCount > 1) {
        return {
          success: false,
          message: `Multiple patients found with name "${patientName}". Please search and select the correct patient.`,
        }
      }
    }

    if (!patient) {
      return {
        success: false,
        message: 'Patient record not found. Please register the patient first.',
      }
    }

    // Check for duplicate appointments (same patient, same time window)
    const oneHourBefore = new Date(date.getTime() - 60 * 60 * 1000)
    const oneHourAfter = new Date(date.getTime() + 60 * 60 * 1000)

    const existingAppointment = await prisma.appointment.findFirst({
      where: {
        patientId: patient.id,
        date: { gte: oneHourBefore, lte: oneHourAfter },
        status: { in: ['SCHEDULED', 'WAITING'] },
        deletedAt: null,
      },
    })

    if (existingAppointment) {
      const existingTime = existingAppointment.date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      })
      return {
        success: false,
        message: `Patient already has an appointment at ${existingTime}. Please choose a different time.`,
      }
    }

    // Use transaction for consistency
    await prisma.$transaction(async (tx) => {
      // Find or create casepaper
      let casepaper = await tx.casepaper.findFirst({
        where: { patientId: patient.id, deletedAt: null },
        orderBy: { createdAt: 'desc' },
      })

      if (!casepaper) {
        const clinic = await tx.clinic.findFirst({
          where: { deletedAt: null },
        })

        if (!clinic) {
          throw new Error('No clinic found. Please contact administrator.')
        }

        casepaper = await tx.casepaper.create({
          data: {
            patientId: patient.id,
            clinicId: clinic.id,
            complaint: 'Appointment Booking',
            visitType: 'OPD',
          },
        })
      }

      // Create appointment
      await tx.appointment.create({
        data: {
          date: date,
          doctor: doctor || undefined,
          type: type,
          status: 'SCHEDULED',
          patientId: patient.id,
          casepaperId: casepaper.id,
        },
      })
    })

    revalidatePath('/reception')
    log.success({ patientId: patient.id })

    return { success: true, message: 'Appointment booked successfully' }
  } catch (error: unknown) {
    log.failed(error)

    // Handle Prisma errors
    if (error && typeof error === 'object' && 'code' in error) {
      const code = (error as { code: string }).code
      if (code.startsWith('P')) {
        return { success: false, message: getPrismaErrorMessage(code) }
      }
    }

    if (error instanceof Error) {
      return { success: false, message: error.message }
    }

    return { success: false, message: 'Failed to book appointment. Please try again.' }
  }
}

// =============================================================================
// RESCHEDULE APPOINTMENT
// =============================================================================

export async function rescheduleAppointmentAction(
  prevState: AppointmentState | null,
  formData: FormData
): Promise<AppointmentState> {
  const appointmentId = formData.get('appointmentId') as string
  const dateStr = formData.get('date') as string

  // Support both single time field and separate hour/minute fields
  let timeStr = formData.get('time') as string
  if (!timeStr) {
    const hour = formData.get('hour') as string
    const minute = formData.get('minute') as string
    if (hour && minute) {
      timeStr = `${hour}:${minute}`
    }
  }

  if (!appointmentId || !dateStr || !timeStr) {
    return { success: false, message: 'Missing required fields' }
  }

  return rescheduleAppointment(appointmentId, new Date(`${dateStr}T${timeStr}`))
}

export async function rescheduleAppointment(
  appointmentId: string,
  newDate: Date
): Promise<AppointmentState> {
  const log = createActionLogger('rescheduleAppointment')

  try {
    log.start({ appointmentId, newDate: newDate.toISOString() })

    // Validate date
    if (isNaN(newDate.getTime())) {
      return { success: false, message: 'Invalid date format' }
    }

    // Prevent rescheduling to past
    const now = new Date()
    if (newDate < now) {
      return { success: false, message: 'Cannot reschedule appointments to the past' }
    }

    // Check if appointment exists
    const existingAppointment = await prisma.appointment.findUnique({
      where: { id: appointmentId },
      include: { patient: true },
    })

    if (!existingAppointment || existingAppointment.deletedAt) {
      return { success: false, message: 'Appointment not found' }
    }

    if (existingAppointment.patient?.deletedAt) {
      return { success: false, message: 'Cannot reschedule - patient record deleted' }
    }

    // Check for double booking (same doctor, same time)
    const exactMatch = await prisma.appointment.findFirst({
      where: {
        date: newDate,
        doctor: existingAppointment.doctor,
        status: { not: 'CANCELLED' },
        deletedAt: null,
        id: { not: appointmentId },
      },
    })

    if (exactMatch) {
      log.info('Double booking detected')
      return { success: false, message: 'This time slot is already booked.' }
    }

    // Check for conflicting appointments (same patient, within 1 hour)
    const oneHourBefore = new Date(newDate.getTime() - 60 * 60 * 1000)
    const oneHourAfter = new Date(newDate.getTime() + 60 * 60 * 1000)

    const conflictingAppointment = await prisma.appointment.findFirst({
      where: {
        id: { not: appointmentId },
        patientId: existingAppointment.patientId,
        date: { gte: oneHourBefore, lte: oneHourAfter },
        status: { in: ['SCHEDULED', 'WAITING'] },
        deletedAt: null,
      },
    })

    if (conflictingAppointment) {
      const conflictTime = conflictingAppointment.date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      })
      return { success: false, message: `Patient already has an appointment at ${conflictTime}` }
    }

    // Update appointment
    await prisma.appointment.update({
      where: { id: appointmentId },
      data: { date: newDate, status: 'SCHEDULED' },
    })

    revalidatePath('/reception')
    log.success({ appointmentId })

    return { success: true, message: 'Appointment rescheduled successfully' }
  } catch (error: unknown) {
    log.failed(error)

    if (error && typeof error === 'object' && 'code' in error) {
      const code = (error as { code: string }).code
      if (code === 'P2025') {
        return { success: false, message: 'Appointment not found' }
      }
    }

    if (error instanceof Error) {
      return { success: false, message: error.message }
    }

    return { success: false, message: 'Failed to reschedule appointment' }
  }
}

// =============================================================================
// GET DAY APPOINTMENTS
// =============================================================================

export async function getDayAppointments(date: Date): Promise<AppointmentListItem[]> {
  const start = new Date(date)
  start.setHours(0, 0, 0, 0)

  const end = new Date(date)
  end.setHours(23, 59, 59, 999)

  const appointments = await prisma.appointment.findMany({
    where: {
      date: { gte: start, lte: end },
      deletedAt: null,
      patient: { deletedAt: null },
    },
    include: { patient: true },
    orderBy: { date: 'asc' },
  })

  return appointments.map((appt) => ({
    id: appt.id,
    time: appt.date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    name: appt.patient.name,
    type: appt.type,
    doctor: appt.doctor || 'Unknown',
    status: appt.status,
    date: appt.date,
  }))
}

// =============================================================================
// GET MONTH APPOINTMENT COUNTS
// =============================================================================

export async function getMonthAppointmentCounts(
  year: number,
  month: number
): Promise<AppointmentCounts> {
  const start = new Date(year, month, 1)
  const end = new Date(year, month + 1, 0)
  end.setHours(23, 59, 59, 999)

  const appointments = await prisma.appointment.findMany({
    where: {
      date: { gte: start, lte: end },
      deletedAt: null,
    },
    select: { date: true, status: true },
  })

  const counts: AppointmentCounts = {}

  appointments.forEach((appt) => {
    const day = appt.date.getDate()
    if (!counts[day]) counts[day] = { total: 0, waiting: 0, completed: 0 }

    counts[day].total++
    if (appt.status === 'WAITING' || appt.status === 'SCHEDULED') counts[day].waiting++
    if (appt.status === 'COMPLETED') counts[day].completed++
  })

  return counts
}
