import { z } from "zod";

export const jobSchema = z.object({
  title: z.string(),
  description: z.string(),
  company: z.string(),
  type: z.string(),
  stack: z.string(),
  jobUrl: z.url(),
  contactMail: z.email(),
  status: z.string(),
  apply: z.date(),
});

export type Job = z.infer<typeof jobSchema>;
