import { z } from 'zod';
import dayjs from 'dayjs';

const dueDateCreate = z
  .string()
  .optional()
  .nullable()
  .refine(
    (val) => !val || !dayjs(val).isBefore(dayjs().startOf('day')),
    'Due date cannot be in the past.'
  );

const dueDateUpdate = z.string().optional().nullable();

export const createToDoSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title must be 200 characters or fewer'),
  dueDate: dueDateCreate,
});

export const updateToDoSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title must be 200 characters or fewer'),
  dueDate: dueDateUpdate,
  isCompleted: z.boolean(),
});

export const createToDoRequestSchema = z.object({
  title: z.string().min(1).max(200),
  dueDate: z.string().nullable().optional(),
});

export const updateToDoRequestSchema = z.object({
  title: z.string().min(1).max(200),
  dueDate: z.string().nullable().optional(),
  isCompleted: z.boolean().optional(),
});

export const toDoSchema = z.object({
  id: z.string().uuid(),
  title: z.string().max(200),
  dueDate: z.string().date().nullable(),
  isCompleted: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
  completedAt: z.string().nullable(),
});

export const paginatedResultSchema = z.object({
  items: z.array(toDoSchema),
  totalCount: z.number(),
  page: z.number(),
  pageSize: z.number(),
});

export type CreateToDoFormValues = z.infer<typeof createToDoSchema>;
export type UpdateToDoFormValues = z.infer<typeof updateToDoSchema>;
export type CreateToDoRequest = z.infer<typeof createToDoRequestSchema>;
export type UpdateToDoRequest = z.infer<typeof updateToDoRequestSchema>;
export type ToDo = z.infer<typeof toDoSchema>;
export type PaginatedResult = z.infer<typeof paginatedResultSchema>;
