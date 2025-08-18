import { z } from 'zod';

export const taskSchemaZod = z.object({
  name: z.string().min(1),
  due: z.coerce.date(),
  notes: z.string(),
});

export const taskUpdateSchemaZod = taskSchemaZod.partial();

export type taskData = z.infer<typeof taskSchemaZod>;
export type updateTask = z.infer<typeof taskUpdateSchemaZod>;
