'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'

// Type-safe constants for validation (since SQLite doesn't support enums)
const VALID_VISIT_TYPES = ['OPD', 'IPD'] as const
type VisitType = typeof VALID_VISIT_TYPES[number]

export type ActionState = {
    success: boolean
    message: string
}

// Helper function to parse visit type
function parseVisitType(visitType: string): VisitType {
  const upperVisitType = visitType.toUpperCase() as VisitType
  if (VALID_VISIT_TYPES.includes(upperVisitType)) {
    return upperVisitType
  }
  return 'OPD'
}

export async function updateClinicSettings(prevState: ActionState | null, formData: FormData): Promise<ActionState> {
    try {
        const visitTypeStr = formData.get('defaultVisitType') as string

        if (!visitTypeStr) {
            return { success: false, message: 'Visit type is required' }
        }

        const defaultVisitType = parseVisitType(visitTypeStr)

        // Find the first clinic (assuming single clinic setup for now)
        const clinic = await prisma.clinic.findFirst({
            where: { deletedAt: null }
        })

        if (!clinic) {
            // Create default clinic if not exists
            await prisma.clinic.create({
                data: {
                    name: "My Clinic",
                    defaultVisitType: defaultVisitType
                }
            })
        } else {
             await prisma.clinic.update({
                where: { id: clinic.id },
                data: {
                    defaultVisitType: defaultVisitType
                }
            })
        }

        revalidatePath('/admin')
        revalidatePath('/reception')

        return {
            success: true,
            message: 'Settings updated successfully!'
        }

    } catch (error) {
        console.error('Settings Update Error:', error)
        return {
            success: false,
            message: 'Failed to update settings. Please try again.'
        }
    }
}

export async function getClinicSettings() {
    try {
        const clinic = await prisma.clinic.findFirst({
            where: { deletedAt: null }
        })
        return {
            defaultVisitType: clinic?.defaultVisitType || 'OPD'
        }
    } catch (error) {
        return { defaultVisitType: 'OPD' }
    }
}
