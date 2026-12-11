import { z } from 'zod';

export const createSessionSchema = z.object({
  body: z.object({
    teacherId: z.string().cuid('Invalid teacher ID'),
    skillId: z.string().cuid('Invalid skill ID'),
    scheduledAt: z.string().datetime('Invalid ISO datetime string'),
    durationMin: z.number().int().min(15).max(180).default(60),
    teacherNote: z.string().max(500, 'Notes cannot exceed 500 characters').optional(),
  }),
});

export const cancelSessionSchema = z.object({
  body: z.object({
    reason: z.string().min(5, 'Cancellation reason must be at least 5 characters long'),
  }),
});
