import { z } from 'zod';

export const jobSchemaZod = z.object({
  title: z.string().min(1),
  company: z.string().min(1),
  location: z.string().min(1),
  jobUrl: z.url(),
  status: z.enum([
    'pending',
    'applied',
    'interviewing',
    'rejected',
    'accepted',
  ]),
  priority: z.string(),
  contactEmail: z.email(),
});

export const jobUpdateSchemaZod = jobSchemaZod.partial();

export type JobData = z.infer<typeof jobSchemaZod>;
export type UpdateJobData = z.infer<typeof jobUpdateSchemaZod>;

// Validate query parameters
/* const getJobsQuerySchema = z.object({
  page: z.string().transform(Number).pipe(z.number().positive()).optional(),
  limit: z.string().transform(Number).pipe(z.number().max(100)).optional(),
  department: z.string().optional(),
}); */

// router.get('/jobs', validateQuery(getJobsQuerySchema), getAllJobs);

// Validate URL parameters
/* const jobParamsSchema = z.object({
  id: z.uuid('Invalid job ID format'),
});
 */
// router.get('/jobs/:id', validateParams(jobParamsSchema), getJobById);

// Advanced usage with options
// router.post('/jobs',
//   validateBody(createJobSchema, { stripUnknown: true }),
//   createJob
// );
