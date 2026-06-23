import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";
import { eq } from "drizzle-orm";

import { db } from "@/db";
import { appointmentsTable, doctorsTable } from "@/db/schema";
import { generateTimeSlots } from "@/helpers/time";

dayjs.extend(utc);
dayjs.extend(timezone);

export type TimeSlot = { value: string; available: boolean; label: string };

/** Lógica central de horários disponíveis de um médico numa data (compartilhada app + público). */
export async function computeAvailableTimes(
  doctorId: string,
  date: string, // YYYY-MM-DD
): Promise<TimeSlot[]> {
  const doctor = await db.query.doctorsTable.findFirst({
    where: eq(doctorsTable.id, doctorId),
  });
  if (!doctor) throw new Error("Médico não encontrado");

  const selectedDayOfWeek = dayjs(date).day();
  const doctorIsAvailable =
    selectedDayOfWeek >= doctor.availableFromWeekDay &&
    selectedDayOfWeek <= doctor.availableToWeekDay;
  if (!doctorIsAvailable) return [];

  const appointments = await db.query.appointmentsTable.findMany({
    where: eq(appointmentsTable.doctorId, doctorId),
  });
  const appointmentsOnSelectedDate = appointments
    .filter((a) => dayjs(a.date).isSame(date, "day"))
    .map((a) => dayjs(a.date).tz("America/Sao_Paulo").format("HH:mm:ss"));

  const timeSlots = generateTimeSlots();
  const from = doctor.availableFromTime;
  const to = doctor.availableToTime;
  const doctorTimeSlots = timeSlots.filter((time) => {
    const t = dayjs()
      .set("hour", Number(time.split(":")[0]))
      .set("minute", Number(time.split(":")[1]))
      .set("second", 0)
      .format("HH:mm:ss");
    return t >= from && t <= to;
  });

  const today = dayjs().tz("America/Sao_Paulo").format("YYYY-MM-DD");
  const now = dayjs().tz("America/Sao_Paulo");

  return doctorTimeSlots.map((time) => {
    let isAvailable = !appointmentsOnSelectedDate.includes(time);
    if (date === today) {
      const slot = dayjs()
        .tz("America/Sao_Paulo")
        .set("hour", Number(time.split(":")[0]))
        .set("minute", Number(time.split(":")[1]))
        .set("second", 0);
      if (slot.isBefore(now, "minute")) isAvailable = false;
    }
    return { value: time, available: isAvailable, label: time.substring(0, 5) };
  });
}
