'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import {
  CreatePatientSchema,
  PatientSearchSchema,
  parseAppointmentType,
  parseGender,
  parseVisitType,
  PhoneSchema,
  AgeSchema,
  EmailSchema,
  ComplaintSchema,
  type Gender,
  type VisitType,
  type AppointmentType,
} from '@/lib/validations'
import {
  createActionLogger,
  handleActionError,
  type ActionResponse,
} from '@/lib/logger'
import { checkAppointmentConflicts } from '@/lib/appointments'

// =============================================================================
// TYPES
// =============================================================================

export type ActionState = {
  success: boolean
  message: string
  data?: {
    casepaperId: string
    patientId: string
    patientName: string
    isNewPatient: boolean
    isExisting: boolean
    appointmentDate?: string
    appointmentTime?: string
    doctor?: string
    appointmentType?: string
  }
}

// Inline type definition to avoid runtime issues with 'use server' type imports
type PatientSearchData = {
  id: string
  name: string
  phone: string
  gender: string
  age: number
  email: string
}

type CasepaperSearchData = {
  id: string
  complaint: string | null
  createdAt: Date
}

type PatientSearchResult = {
  patient: PatientSearchData
  casepapers?: CasepaperSearchData[]
}

// =============================================================================
// CREATE PATIENT AND CASEPAPER
// =============================================================================

export async function createPatientAndCasepaper(
  prevState: ActionState | null,
  formData: FormData
): Promise<ActionState> {
  const log = createActionLogger('createPatientAndCasepaper')

  try {
    // Extract form data
    const patientId = formData.get('patientId') as string
    const name = formData.get('name') as string
    const phone = formData.get('phone') as string
    const ageStr = formData.get('age') as string
    const genderStr = formData.get('gender') as string
    const address = formData.get('address') as string
    const email = formData.get('email') as string
    const complaint = formData.get('complaint') as string
    const visitTypeStr = (formData.get('visitType') as string) || 'OPD'

    // Appointment fields
    const appointmentDate = formData.get('appointmentDate') as string
    let appointmentTime = formData.get('appointmentTime') as string
    if (!appointmentTime) {
      const hour = formData.get('appointmentHour') as string
      const minute = formData.get('appointmentMinute') as string
      if (hour && minute) {
        appointmentTime = `${hour}:${minute}`
      }
    }
    const doctor = (formData.get('doctor') as string) || 'Dr. Sarah Smith'
    const appointmentType = (formData.get('appointmentType') as string) || 'Consultation'

    log.start({ patientId, hasNewPatient: !patientId })

    // Validate complaint (required for all)
    const complaintResult = ComplaintSchema.safeParse(complaint)
    if (!complaintResult.success) {
      return { success: false, message: complaintResult.error.issues[0].message }
    }

    // Validate appointment date/time
    if (!appointmentDate || !appointmentTime) {
      return { success: false, message: 'Please select appointment date and time' }
    }

    // Validate patient data for new patients
    let cleanedPhone = ''
    let validatedAge: number | undefined
    let validatedGender: Gender | null = null
    let validatedEmail: string | undefined

    if (!patientId) {
      // New patient - validate all required fields
      if (!name || !phone || !ageStr || !genderStr) {
        return { success: false, message: 'Missing required fields (name, phone, age, gender)' }
      }

      // Validate phone
      const phoneResult = PhoneSchema.safeParse(phone)
      if (!phoneResult.success) {
        return { success: false, message: phoneResult.error.issues[0].message }
      }
      cleanedPhone = phoneResult.data

      // Validate age
      const ageResult = AgeSchema.safeParse(parseInt(ageStr, 10))
      if (!ageResult.success) {
        return { success: false, message: ageResult.error.issues[0].message }
      }
      validatedAge = ageResult.data

      // Validate gender
      validatedGender = parseGender(genderStr)
      if (!validatedGender) {
        return { success: false, message: 'Invalid gender value. Must be MALE, FEMALE, or OTHER' }
      }

      // Validate email (optional)
      if (email) {
        const emailResult = EmailSchema.safeParse(email)
        if (!emailResult.success) {
          return { success: false, message: emailResult.error.issues[0].message }
        }
        validatedEmail = emailResult.data
      }
    }

    // Parse visit type
    const visitType = parseVisitType(visitTypeStr)

    // Parse appointment date/time
    const appointmentDateTime = new Date(`${appointmentDate}T${appointmentTime}`)
    if (isNaN(appointmentDateTime.getTime())) {
      return { success: false, message: 'Invalid appointment date or time' }
    }

    // Use transaction for atomic operations
    const result = await prisma.$transaction(async (tx) => {
      // 1. Get or create default clinic
      let clinic = await tx.clinic.findFirst({
        where: { deletedAt: null },
      })
      if (!clinic) {
        clinic = await tx.clinic.create({
          data: {
            name: 'Default Clinic',
            address: 'Local',
            defaultVisitType: 'OPD',
          },
        })
      }

      // 2. Get or create patient
      let patient
      let isNewPatient = false

      if (patientId) {
        // Existing patient - fetch by ID
        patient = await tx.patient.findUnique({
          where: { id: patientId, deletedAt: null },
        })
        if (!patient) {
          throw new Error('Patient not found')
        }
      } else {
        // New patient - upsert for atomic creation
        patient = await tx.patient.upsert({
          where: { phone: cleanedPhone },
          update: {
            email: validatedEmail || undefined,
            address: address || undefined,
          },
          create: {
            name,
            phone: cleanedPhone,
            email: validatedEmail || undefined,
            age: validatedAge,
            gender: validatedGender!,
            address: address || undefined,
          },
        })
        isNewPatient = patient.createdAt.getTime() === patient.updatedAt.getTime()
      }

      // 3. Create casepaper
      const casepaper = await tx.casepaper.create({
        data: {
          patientId: patient.id,
          clinicId: clinic.id,
          complaint: complaintResult.data,
          visitType: visitType,
        },
      })

      // 4. Check for double booking (consistent validation)
      const conflictCheck = await checkAppointmentConflicts({
        date: appointmentDateTime,
        doctor: doctor,
        patientId: patient.id,
      }, tx)

      if (conflictCheck.hasConflict) {
        throw new Error(conflictCheck.message || 'Appointment conflict detected.')
      }

      // 5. Create appointment
      const parsedAppointmentType = parseAppointmentType(appointmentType)

      await tx.appointment.create({
        data: {
          date: appointmentDateTime,
          doctor: doctor || undefined,
          type: parsedAppointmentType,
          status: 'SCHEDULED',
          patientId: patient.id,
          casepaperId: casepaper.id,
        },
      })

      return { patient, casepaper, isNewPatient }
    })

    revalidatePath('/reception')

    log.success({
      patientId: result.patient.id,
      casepaperId: result.casepaper.id,
      isNewPatient: result.isNewPatient,
    })

    return {
      success: true,
      message: 'Appointment booked successfully.',
      data: {
        casepaperId: result.casepaper.id,
        patientId: result.patient.id,
        patientName: result.patient.name,
        isNewPatient: result.isNewPatient,
        isExisting: false,
        appointmentDate,
        appointmentTime,
        doctor,
        appointmentType,
      },
    }
  } catch (error) {
    log.failed(error)

    // Handle specific error messages
    if (error instanceof Error) {
      // Appointment conflict errors
      if (error.message.includes('time slot') || error.message.includes('already has an appointment')) {
        return { success: false, message: error.message }
      }
      if (error.message === 'Patient not found') {
        return { success: false, message: error.message }
      }
    }

    return { success: false, message: 'Failed to process request. Please try again.' }
  }
}

// =============================================================================
// SEARCH PATIENT
// =============================================================================

export async function searchPatient(
  query: string
): Promise<{ success: boolean; results: PatientSearchResult[] }> {
  const log = createActionLogger('searchPatient')

  try {
    // Validate search query
    const queryResult = PatientSearchSchema.safeParse({ query })
    if (!queryResult.success) {
      // Return empty results for short queries (not an error)
      if (query.length < 3) {
        return { success: true, results: [] }
      }
      return { success: false, results: [] }
    }

    const sanitizedQuery = queryResult.data.query
    log.start({ queryLength: sanitizedQuery.length })

    // Search by casepaper ID
    const casepaperMatches = await prisma.casepaper.findMany({
      where: {
        id: { contains: sanitizedQuery },
        deletedAt: null,
      },
      include: {
        patient: {
          include: {
            casepapers: {
              where: { deletedAt: null },
              orderBy: { createdAt: 'desc' },
              take: 5,
            },
          },
        },
      },
      take: 5,
    })

    // Extract patients from casepaper matches
    const casepaperPatients = casepaperMatches
      .filter((cp) => cp.patient.deletedAt === null)
      .map((cp) => cp.patient)

    // Search patients by name or phone
    const directPatients = await prisma.patient.findMany({
      where: {
        deletedAt: null,
        OR: [
          { phone: { contains: sanitizedQuery } },
          { name: { contains: sanitizedQuery } },
        ],
      },
      include: {
        casepapers: {
          where: { deletedAt: null },
          orderBy: { createdAt: 'desc' },
          take: 5,
        },
      },
      take: 10,
    })

    // Merge and deduplicate
    const allPatients = [...casepaperPatients, ...directPatients]
    const uniquePatientsMap = new Map<string, (typeof directPatients)[0]>()

    allPatients.forEach((p) => {
      if (!uniquePatientsMap.has(p.id)) {
        uniquePatientsMap.set(p.id, p)
      }
    })

    const uniquePatients = Array.from(uniquePatientsMap.values())

    if (uniquePatients.length === 0) {
      return { success: true, results: [] }
    }

    // Map to clean structure
    const results: PatientSearchResult[] = uniquePatients.map((patient) => ({
      patient: {
        id: patient.id,
        name: patient.name,
        phone: patient.phone,
        gender: patient.gender || 'Unknown',
        age: patient.age || 0,
        email: patient.email || '',
      },
      casepapers: patient.casepapers.map((cp) => ({
        id: cp.id,
        complaint: cp.complaint,
        createdAt: cp.createdAt,
      })),
    }))

    log.success({ resultCount: results.length })

    return {
      success: true,
      results,
    }
  } catch (error) {
    log.failed(error)
    return { success: false, results: [] }
  }
}
