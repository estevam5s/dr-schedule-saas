"use server";

import { z } from "zod";

import { computeAvailableTimes } from "@/data/available-times";
import { protectedWithClinicActionClient } from "@/lib/next-safe-action";

export const getAvailableTimes = protectedWithClinicActionClient
  .schema(
    z.object({
      doctorId: z.string(),
      date: z.string().date(), // YYYY-MM-DD,
    }),
  )
  .action(async ({ parsedInput }) => {
    return computeAvailableTimes(parsedInput.doctorId, parsedInput.date);
  });
