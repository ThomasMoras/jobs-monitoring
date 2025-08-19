import { Router } from 'express';
import {
  createJob,
  deleteJob,
  getAllJobs,
  getJobById,
  updateJob,
} from '@controllers/jobController.js';
import { validateBody } from '@middleware/validationMiddleware';
import { jobSchemaZod, jobUpdateSchemaZod } from '@validators/jobSchema';

const router: Router = Router();

router.get('/', getAllJobs);
router.get('/:id', getJobById);
router.post('/', validateBody(jobSchemaZod), createJob);
router.put('/:id', validateBody(jobUpdateSchemaZod), updateJob);
router.delete('/:id', deleteJob);

export default router;
