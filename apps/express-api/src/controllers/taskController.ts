import { createChildLogger, logUtils } from '@config/logging';
import { NotFoundError, ValidationError } from '@errors/.';
import { Request, Response, type NextFunction } from 'express';
import { taskService } from '@services/taskService';
import { taskSchemaZod } from '@validators/taskSchema';

const controllerLogger = createChildLogger('task-controller');

export async function getAllTasks(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const tasks = await taskService.getTasks(req.query);

    logUtils.businessEvent('tasks_retrieved_all', {
      count: tasks.length,
      filter: req.query,
    });
    res.status(201).json({ sucess: true, count: tasks.length, data: tasks });
  } catch (error) {
    next(error);
  }
}

export async function getTaskById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    if (id === undefined) throw new ValidationError('Tasks ID is required', id);
    const task = await taskService.getTask(id);
    if (!task) throw new NotFoundError(`Task with ${id} not found`);
    res.status(200).json({
      sucess: true,
      data: task,
    });
  } catch (error) {
    next(error);
  }
}

export async function createTask(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const taskBody = req.body;
    const parsedTask = taskSchemaZod.parse(taskBody);
    controllerLogger.info(parsedTask);

    const task = await taskService.createTask(parsedTask);

    logUtils.businessEvent('task_created', {
      taskId: task.id,
    });

    res.status(201).json({
      success: true,
      data: task,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateTask(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    if (!id) throw new ValidationError('Task ID is required', id);
    const task = await taskService.updateTask(id, req.body);
    if (!task) throw new NotFoundError('Task');

    logUtils.businessEvent('task_updated', {
      taskId: id,
    });

    res.status(200).json({
      success: true,
      data: task,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteTask(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const { id } = req.params;

  try {
    if (!id) throw new ValidationError('Task ID is required', 'id');

    const deleted = await taskService.deleteTask(id);

    if (!deleted) throw new NotFoundError('Task');

    logUtils.businessEvent('task_deleted', {
      taskId: id,
    });

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
    });
  } catch (error) {
    next(error);
  }
}
