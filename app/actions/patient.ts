'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'

// Type-safe constants for validation (since SQLite doesn't support enums)
const VALID_GENDERS = ['MALE', 'FEMALE', 'OTHER'] as const
const VALID_VISIT_TYPES = ['OPD', 'IPD'] as const

type Gender = typeof VALID_GENDERS[number]
type VisitType = typeof VALID_VISIT_TYPES[number]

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
  }
}

// Helper function to validate and convert gender string
function parseGender(gender: string): Gender | null {
  const upperGender = gender.toUpperCase() as Gender
  if (VALID_GENDERS.includes(upperGender)) {
    return upperGender
  }
  return null
}

// Helper function to validate and convert visit type string
function parseVisitType(visitType: string): VisitType {
  const upperVisitType = visitType.toUpperCase() as VisitType
  if (VALID_VISIT_TYPES.includes(upperVisitType)) {
    return upperVisitType
  }
  return 'OPD' // Default to OPD
}

export async function createPatientAndCasepaper(prevState: ActionState | null, formData: FormData): Promise<ActionState> {
  const patientId = formData.get('patientId') as string
  const name = formData.get('name') as string
  const phone = formData.get('phone') as string
  const ageStr = formData.get('age') as string
  const genderStr = formData.get('gender') as string
  const address = formData.get('address') as string
  const email = formData.get('email') as string
  const complaint = formData.get('complaint') as string
  const visitTypeStr = (formData.get('visitType') as string) || 'OPD'

  // New Fields
  const appointmentDate = formData.get('appointmentDate') as string
  const appointmentTime = formData.get('appointmentTime') as string

  // Validation
  if (!complaint) {
    return { success: false, message: 'Complaint/Reason for visit is required' }
  }

  // Validate Appointment Time selection
  if (!appointmentDate || !appointmentTime) {
      return { success: false, message: 'Please select appointment date and time' }
  }

  // If patient ID is provided, it's an existing patient - skip phone validation
  let cleanedPhone = '';
  if (!patientId) {
    // New patient - validate all fields including phone
    if (!name || !phone || !ageStr || !genderStr) {
      return { success: false, message: 'Missing required fields' }
    }

    // Clean and validate phone number (remove spaces, dashes, +91, etc.)
    cleanedPhone = phone.replace(/[\s\-\(\)\+]/g, '').replace(/^91/, '');

    if (!/^\d{10}$/.test(cleanedPhone)) {
      return { success: false, message: 'Phone number must be exactly 10 digits' }
    }
  }

  // Parse visit type
  const visitType = parseVisitType(visitTypeStr)

  try {
    // 1. Get Default Clinic
    let clinic = await prisma.clinic.findFirst({
      where: { deletedAt: null }
    })
    if (!clinic) {
      clinic = await prisma.clinic.create({
        data: {
          name: 'Default Clinic',
          address: 'Local',
          defaultVisitType: 'OPD'
        }
      })
    }

    // 2. Get or create patient
    let patient;
    let isNewPatient = false;

    if (patientId) {
      // Existing patient - just fetch by ID
      patient = await prisma.patient.findUnique({
        where: { id: patientId, deletedAt: null }
      })

      if (!patient) {
        return { success: false, message: 'Patient not found' }
      }
    } else {
      // New patient - validate additional fields
      const age = parseInt(ageStr, 10)
      if (isNaN(age) || age < 0 || age > 150) {
        return { success: false, message: 'Age must be between 0 and 150' }
      }

      const gender = parseGender(genderStr)
      if (!gender) {
        return { success: false, message: 'Invalid gender value' }
      }

      // Validate email if provided
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return { success: false, message: 'Invalid email format' }
      }

      // Use upsert for atomic patient creation (prevents race conditions)
      patient = await prisma.patient.upsert({
        where: { phone: cleanedPhone },
        update: {
          email: email || undefined,
          address: address || undefined
        },
        create: {
          name,
          phone: cleanedPhone,
          email: email || undefined,
          age,
          gender,
          address: address || undefined
        }
      })

      isNewPatient = patient.createdAt.getTime() === patient.updatedAt.getTime()
    }

    // 3. Create NEW Casepaper (Multiple casepapers allowed per patient now)
    const casepaper = await prisma.casepaper.create({
        data: {
            patientId: patient.id,
            clinicId: clinic.id,
            complaint: complaint,
            visitType: visitType
        }
    })

    revalidatePath('/reception')

    return {
        success: true,
        message: 'Casepaper generated successfully.',
        data: {
            casepaperId: casepaper.id,
            patientId: patient.id,  // Include patient ID for appointment booking
            patientName: patient.name,
            isNewPatient: isNewPatient,
            isExisting: false,
            appointmentDate, // Pass back to frontend
            appointmentTime
        }
    }

  } catch (error) {
    console.error('Registration Error:', error)
    return { success: false, message: 'Failed to process request.' }
  }
}



export async function searchPatient(query: string): Promise<{ success: boolean, results: any[] }> {
  try {
    if (!query || query.length < 3) {
       return { success: true, results: [] }
    }

    // Sanitize query to prevent SQL injection patterns
    const sanitizedQuery = query.trim().slice(0, 50) // Limit length

    // 1. Search by Casepaper ID
    // We search casepapers that match the ID, and fetch their associated patients
    const casepaperMatches = await prisma.casepaper.findMany({
        where: {
            id: { contains: sanitizedQuery },
            deletedAt: null
        },
        include: {
            patient: {
                include: {
                    casepapers: {
                        where: { deletedAt: null },
                        orderBy: { createdAt: 'desc' },
                        take: 5
                    }
                }
            }
        },
        take: 5
    })

    // Extract patients from casepaper matches (filter out deleted patients)
    const casepaperPatients = casepaperMatches
        .filter(cp => cp.patient.deletedAt === null)
        .map(cp => cp.patient)


    // 2. Search Patients by Name or Phone
    const directPatients = await prisma.patient.findMany({
        where: {
            deletedAt: null,
            OR: [
                { phone: { contains: sanitizedQuery } },
                { name: { contains: sanitizedQuery } }
            ]
        },
        include: {
            casepapers: {
                where: { deletedAt: null },
                orderBy: { createdAt: 'desc' },
                take: 5
            }
        },
        take: 10
    })

    // 3. Merge and Deduplicate
    const allPatients = [...casepaperPatients, ...directPatients]
    const uniquePatientsMap = new Map<string, typeof directPatients[0]>()

    allPatients.forEach(p => {
        if (!uniquePatientsMap.has(p.id)) {
            uniquePatientsMap.set(p.id, p)
        }
    })

    const uniquePatients = Array.from(uniquePatientsMap.values())

    if (uniquePatients.length === 0) {
        return { success: true, results: [] }
    }

    // Map to clean structure with proper enum handling
    const results = uniquePatients.map(patient => ({
        patient: {
            id: patient.id,
            name: patient.name,
            phone: patient.phone,
            gender: patient.gender || 'Unknown',
            age: patient.age || 0,
            email: patient.email || ''
        },
        casepapers: patient.casepapers.map(cp => ({
            id: cp.id,
            complaint: cp.complaint,
            createdAt: cp.createdAt
        }))
    }))

    return {
        success: true,
        results
    }

  } catch (error) {
    console.error('Search Error:', error)
    return { success: false, results: [] }
  }
}
