import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('--- Starting Verification ---')

  // Cleanup
  await prisma.appointment.deleteMany()
  await prisma.casepaper.deleteMany()
  await prisma.patient.deleteMany()
  await prisma.clinic.deleteMany()
  console.log('1. Cleanup complete')

  // 1. Create Patient and Clinic
  const patient = await prisma.patient.create({
    data: { name: 'John Doe', phone: '1234567890' },
  })
  const clinic = await prisma.clinic.create({
    data: { name: 'City Homoepathy', address: '123 Main St' },
  })
  console.log('2. Created Patient and Clinic')

  // 2. Create Linked Casepaper
  const casepaper1 = await prisma.casepaper.create({
    data: {
      patientId: patient.id,
      clinicId: clinic.id,
    },
  })
  console.log('3. Created Casepaper 1:', casepaper1.id)

  // 3. Attempt Duplicate Casepaper (Should Fail)
  try {
    await prisma.casepaper.create({
      data: {
        patientId: patient.id,
        clinicId: clinic.id,
      },
    })
    console.error('ERROR: Duplicate Casepaper allowed! Constraint failed.')
  } catch (e: any) {
    if (e.code === 'P2002') {
      console.log('4. SUCCESS: Duplicate Casepaper prevented by Unique Constraint (P2002)')
    } else {
      console.error('ERROR: Unexpected error:', e)
    }
  }

  // 4. Create Appointments
  const appt1 = await prisma.appointment.create({
    data: {
      date: new Date(),
      casepaperId: casepaper1.id,
      patientId: patient.id,
      notes: 'First visit',
    },
  })
  const appt2 = await prisma.appointment.create({
    data: {
      date: new Date(),
      casepaperId: casepaper1.id,
      patientId: patient.id,
      notes: 'Follow up',
    },
  })
  console.log(`5. Created 2 Appointments for Casepaper ${casepaper1.id}`)

  // Verify Counts
  const count = await prisma.appointment.count({
    where: { casepaperId: casepaper1.id },
  })

  if (count === 2) {
      console.log('6. SUCCESS: Verfied 2 appointments linked.')
  } else {
      console.error(`ERROR: Expected 2 appointments, found ${count}`)
  }

  console.log('--- Verification Complete ---')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
