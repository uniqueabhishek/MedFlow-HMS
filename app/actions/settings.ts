'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { parseVisitType, VisitTypeEnum, type VisitType } from '@/lib/validations'
import { createActionLogger } from '@/lib/logger'

// =============================================================================
// TYPES
// =============================================================================

export type ActionState = {
  success: boolean
  message: string
}

export type ClinicSettings = {
  defaultVisitType: VisitType
}

// =============================================================================
// UPDATE CLINIC SETTINGS
// =============================================================================

export async function updateClinicSettings(
  prevState: ActionState | null,
  formData: FormData
): Promise<ActionState> {
  const log = createActionLogger('updateClinicSettings')

  try {
    const visitTypeStr = formData.get('defaultVisitType') as string

    log.start({ visitType: visitTypeStr })

    // Validate visit type
    const validationResult = VisitTypeEnum.safeParse(visitTypeStr?.toUpperCase())
    if (!validationResult.success) {
      return { success: false, message: 'Invalid visit type. Must be OPD or IPD.' }
    }

    const defaultVisitType = validationResult.data

    // Find or create clinic
    const clinic = await prisma.clinic.findFirst({
      where: { deletedAt: null },
    })

    if (!clinic) {
      await prisma.clinic.create({
        data: {
          name: 'My Clinic',
          defaultVisitType: defaultVisitType,
        },
      })
    } else {
      await prisma.clinic.update({
        where: { id: clinic.id },
        data: { defaultVisitType: defaultVisitType },
      })
    }

    revalidatePath('/admin')
    revalidatePath('/reception')

    log.success({ defaultVisitType })

    return {
      success: true,
      message: 'Settings updated successfully!',
    }
  } catch (error) {
    log.failed(error)
    return {
      success: false,
      message: 'Failed to update settings. Please try again.',
    }
  }
}

// =============================================================================
// GET CLINIC SETTINGS
// =============================================================================

export async function getClinicSettings(): Promise<ClinicSettings> {
  try {
    const clinic = await prisma.clinic.findFirst({
      where: { deletedAt: null },
    })

    const visitType = parseVisitType(clinic?.defaultVisitType)

    return {
      defaultVisitType: visitType,
    }
  } catch (error) {
    return { defaultVisitType: 'OPD' }
  }
}
