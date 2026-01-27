import { prisma } from './lib/prisma';
import { rescheduleAppointment } from './app/actions/appointment';

async function main() {
    console.log("Starting debug script...");

    // 1. Find a target appointment to reschedule
    const appointment = await prisma.appointment.findFirst({
        where: { status: 'SCHEDULED' },
        orderBy: { createdAt: 'desc' }
    });

    if (!appointment) {
        console.log("No scheduled appointments found.");
        return;
    }

    console.log(`Found appointment: ${appointment.id} at ${appointment.date}`);

    // 2. Try to reschedule to the SAME time (should succeed, double booking check excludes itself)
    console.log("Attempting to reschedule to same time...");
    const resultSame = await rescheduleAppointment(appointment.id, appointment.date);
    console.log("Same time result:", resultSame);

    // 3. Try to reschedule to a time + 24 hours (Future)
    const futureDate = new Date(appointment.date);
    futureDate.setHours(futureDate.getHours() + 24);
    console.log(`Attempting to reschedule to ${futureDate}...`);

    // Check if that slot is taken
    const conflict = await prisma.appointment.findFirst({
        where: { date: futureDate, status: { not: 'CANCELLED' } }
    });

    if (conflict) {
        console.log("Future slot already taken, skipping test.");
    } else {
        const resultFuture = await rescheduleAppointment(appointment.id, futureDate);
        console.log("Future time result:", resultFuture);
    }
}

main()
  .catch(e => console.error(e))
  .finally(async () => {
    await prisma.$disconnect();
  });
