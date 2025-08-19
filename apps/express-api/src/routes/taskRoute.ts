import {
  createTask,
  deleteTask,
  getAllTasks,
  getTaskById,
  updateTask,
} from '@controllers/taskController';
import { Router } from 'express';
import { validateBody } from '@middleware/validationMiddleware';
import { taskSchemaZod } from '@validators/taskSchema';

const router: Router = Router();

router.get('/', getAllTasks);
router.get('/:id', getTaskById);
router.post('/', createTask);
router.put('/:id', validateBody(taskSchemaZod), updateTask);
router.delete('/:id', deleteTask);

export default router;
