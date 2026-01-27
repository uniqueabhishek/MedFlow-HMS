'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'

// Type-safe constants for validation (since SQLite doesn't support enums)
const VALID_APPOINTMENT_STATUSES = ['SCHEDULED', 'WAITING', 'COMPLETED', 'CANCELLED'] as const
const VALID_APPOINTMENT_TYPES = ['CONSULTATION', 'FOLLOWUP', 'GENERAL_CHECKUP', 'EMERGENCY'] as const
const VALID_VISIT_TYPES = ['OPD', 'IPD'] as const

type AppointmentStatus = typeof VALID_APPOINTMENT_STATUSES[number]
type AppointmentType = typeof VALID_APPOINTMENT_TYPES[number]
type VisitType = typeof VALID_VISIT_TYPES[number]

export type AppointmentState = {
  success: boolean
  message: string
}

// Helper function to parse appointment type
function parseAppointmentType(type: string): AppointmentType {
  const upperType = type.toUpperCase().replace(/[\s-]/g, '_')

  if (upperType === 'FOLLOW_UP') return 'FOLLOWUP'
  if (upperType === 'GENERAL') return 'GENERAL_CHECKUP'

  if (VALID_APPOINTMENT_TYPES.includes(upperType as AppointmentType)) {
    return upperType as AppointmentType
  }

  return 'CONSULTATION' // Default
}

export async function bookAppointment(prevState: AppointmentState | null, formData: FormData): Promise<AppointmentState> {
    try {
        // Get patient ID (preferred) or fallback to patient name
        const patientId = formData.get('patientId') as string;
        const patientName = formData.get('patientName') as string;
        const dateStr = formData.get('date') as string;
        const timeStr = formData.get('time') as string;
        const doctor = formData.get('doctor') as string;
        const typeStr = formData.get('type') as string;

        if ((!patientId && !patientName) || !dateStr || !timeStr) {
            return { success: false, message: 'Missing required fields' };
        }

        // Validate date format
        const date = new Date(`${dateStr}T${timeStr}`);
        if (isNaN(date.getTime())) {
            return { success: false, message: 'Invalid date or time format' };
        }

        // Prevent booking appointments in the past
        const now = new Date();
        if (date < now) {
            return { success: false, message: 'Cannot book appointments in the past' };
        }

        // Parse appointment type
        const type = parseAppointmentType(typeStr || 'Consultation')

        // Find patient by ID (preferred) or by name (fallback for legacy)
        let patient;
        if (patientId) {
            patient = await prisma.patient.findUnique({
                where: { id: patientId, deletedAt: null }
            });
        } else {
            // Fallback to name-based lookup with warning
            patient = await prisma.patient.findFirst({
                where: {
                    name: patientName,
                    deletedAt: null
                }
            });

            // Check if multiple patients with same name exist
            const duplicateCount = await prisma.patient.count({
                where: {
                    name: patientName,
                    deletedAt: null
                }
            });

            if (duplicateCount > 1) {
                return { success: false, message: `Multiple patients found with name "${patientName}". Please search and select the correct patient.` };
            }
        }

        if (!patient) {
             return { success: false, message: 'Patient record not found. Please register the patient first.' };
        }

        // Check for duplicate appointments (same patient, same date within 1 hour)
        const oneHourBefore = new Date(date.getTime() - 60 * 60 * 1000);
        const oneHourAfter = new Date(date.getTime() + 60 * 60 * 1000);

        const existingAppointment = await prisma.appointment.findFirst({
            where: {
                patientId: patient.id,
                date: {
                    gte: oneHourBefore,
                    lte: oneHourAfter
                },
                status: {
                    in: ['SCHEDULED', 'WAITING']
                },
                deletedAt: null
            }
        });

        if (existingAppointment) {
            const existingTime = existingAppointment.date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
            return { success: false, message: `Patient already has an appointment at ${existingTime}. Please choose a different time.` };
        }

        // Use transaction to ensure data consistency
        const result = await prisma.$transaction(async (tx) => {
            // Find latest casepaper
            let casepaper = await tx.casepaper.findFirst({
                where: {
                    patientId: patient.id,
                    deletedAt: null
                },
                orderBy: { createdAt: 'desc' }
            });

            if (!casepaper) {
                // Auto-create a casepaper if none exists (fallback)
                const clinic = await tx.clinic.findFirst({
                    where: { deletedAt: null }
                })

                if (!clinic) {
                    throw new Error('No clinic found. Please contact administrator.');
                }

                casepaper = await tx.casepaper.create({
                    data: {
                        patientId: patient.id,
                        clinicId: clinic.id,
                        complaint: 'Appointment Booking',
                        visitType: 'OPD'
                    }
                });
            }

            // Create appointment
            const appointment = await tx.appointment.create({
                data: {
                    date: date,
                    doctor: doctor || undefined,
                    type: type,
                    status: 'SCHEDULED',
                    patientId: patient.id,
                    casepaperId: casepaper.id
                }
            });

            return { appointment, casepaper };
        });

        revalidatePath('/reception');
        return { success: true, message: 'Appointment booked successfully' };

    } catch (error: any) {
        console.error('Booking Error:', error);

        // Provide specific error messages for common Prisma errors
        if (error.code === 'P2002') {
            return { success: false, message: 'This appointment time is already taken' };
        }
        if (error.code === 'P2003') {
            return { success: false, message: 'Patient or casepaper not found' };
        }
        if (error.code === 'P2025') {
            return { success: false, message: 'Record not found' };
        }

        return { success: false, message: error.message || 'Failed to book appointment. Please try again.' };
    }
}

// Wrapper for form action
export async function rescheduleAppointmentAction(prevState: AppointmentState | null, formData: FormData): Promise<AppointmentState> {
    const appointmentId = formData.get('appointmentId') as string;
    const dateStr = formData.get('date') as string;
    // Support both single time field and separate hour/minute fields
    let timeStr = formData.get('time') as string;
    if (!timeStr) {
        const hour = formData.get('hour') as string;
        const minute = formData.get('minute') as string;
        if (hour && minute) {
            timeStr = `${hour}:${minute}`;
        }
    }

    if (!appointmentId || !dateStr || !timeStr) {
        return { success: false, message: 'Missing required fields' };
    }

    return rescheduleAppointment(appointmentId, new Date(`${dateStr}T${timeStr}`)).then(res => ({
        success: res.success,
        message: res.message // Forward the actual message
    }));
}

export async function rescheduleAppointment(appointmentId: string, newDate: Date) {
    try {
        // Validate date
        if (isNaN(newDate.getTime())) {
            return { success: false, message: 'Invalid date format' };
        }

        // Prevent rescheduling to past dates
        const now = new Date();
        if (newDate < now) {
            return { success: false, message: 'Cannot reschedule appointments to the past' };
        }

        // Check if appointment exists and is not deleted
        const existingAppointment = await prisma.appointment.findUnique({
            where: { id: appointmentId },
            include: { patient: true }
        })

        if (!existingAppointment || existingAppointment.deletedAt) {
            return { success: false, message: 'Appointment not found' };
        }

        if (existingAppointment.patient?.deletedAt) {
            return { success: false, message: 'Cannot reschedule - patient record deleted' };
        }


        console.log(`Rescheduling Appt ${appointmentId} to ${newDate.toISOString()}`);

        // Check for double booking (exact time match) for the SAME DOCTOR
        const exactMatch = await prisma.appointment.findFirst({
            where: {
                date: newDate,
                doctor: existingAppointment.doctor,
                status: {
                    not: 'CANCELLED'
                },
                deletedAt: null,
                id: { not: appointmentId } // Exclude itself
            }
        })

        if (exactMatch) {
            console.log(`Double booking detected with Appt ${exactMatch.id}`);
            return { success: false, message: 'This time slot is already booked.' }
        }

        // Check for conflicting appointments
        const oneHourBefore = new Date(newDate.getTime() - 60 * 60 * 1000);
        const oneHourAfter = new Date(newDate.getTime() + 60 * 60 * 1000);

        const conflictingAppointment = await prisma.appointment.findFirst({
            where: {
                id: { not: appointmentId }, // Exclude current appointment
                patientId: existingAppointment.patientId,
                date: {
                    gte: oneHourBefore,
                    lte: oneHourAfter
                },
                status: {
                    in: ['SCHEDULED', 'WAITING']
                },
                deletedAt: null
            }
        });

        if (conflictingAppointment) {
            const conflictTime = conflictingAppointment.date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
            return { success: false, message: `Patient already has an appointment at ${conflictTime}` };
        }

        // Update appointment
        await prisma.appointment.update({
            where: { id: appointmentId },
            data: {
                date: newDate,
                status: 'SCHEDULED'
            }
        });

        revalidatePath('/reception');
        return { success: true, message: 'Appointment rescheduled successfully' };
    } catch (error: any) {
        console.error('Reschedule Error:', error);

        if (error.code === 'P2025') {
            return { success: false, message: 'Appointment not found' };
        }

        return { success: false, message: error.message || 'Failed to reschedule appointment' };
    }
}

export async function getDayAppointments(date: Date) {
    const start = new Date(date); start.setHours(0,0,0,0);
    const end = new Date(date); end.setHours(23,59,59,999);

    const appointments = await prisma.appointment.findMany({
        where: {
            date: {
                gte: start,
                lte: end
            },
            deletedAt: null,
            patient: {
                deletedAt: null  // Filter deleted patients at database level
            }
        },
        include: {
            patient: true
        },
        orderBy: { date: 'asc' }
    });

    // Transform to UI format
    return appointments.map(appt => ({
        id: appt.id,
        time: appt.date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        name: appt.patient.name,
        type: appt.type,
        doctor: appt.doctor || 'Unknown',
        status: appt.status,
        date: appt.date
    }));
}

export async function getMonthAppointmentCounts(year: number, month: number) {
    const start = new Date(year, month, 1);
    const end = new Date(year, month + 1, 0); end.setHours(23, 59, 59, 999);

    const appointments = await prisma.appointment.findMany({
        where: {
            date: {
                gte: start,
                lte: end
            },
            deletedAt: null
        },
        select: {
            date: true,
            status: true
        }
    });

    // Group by day key (e.g., "5" for 5th of month)
    const counts: Record<number, { total: number, waiting: number, completed: number }> = {};

    appointments.forEach(appt => {
        const day = appt.date.getDate();
        if (!counts[day]) counts[day] = { total: 0, waiting: 0, completed: 0 };

        counts[day].total++;
        if (appt.status === 'WAITING' || appt.status === 'SCHEDULED') counts[day].waiting++;
        if (appt.status === 'COMPLETED') counts[day].completed++;
    });

    return counts;
}
