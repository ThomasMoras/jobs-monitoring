import { Request, Response, NextFunction } from 'express';
import { createChildLogger, logUtils } from '../config/logging.js';
import { jobService } from '../services/jobService.js';
import { NotFoundError, ValidationError } from '../errors/index.js';

// Create module-specific logger
const controllerLogger = createChildLogger('job-controller');

export async function getAllJobs(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const startTime = Date.now();

  try {
    const jobs = await jobService.getAllJobs(req.query);
    const duration = Date.now() - startTime;

    logUtils.businessEvent('jobs_retrieved', {
      count: jobs.length,
      filters: req.query,
      duration,
    });

    res.status(200).json({
      success: true,
      count: jobs.length,
      data: jobs,
    });
  } catch (error) {
    next(error);
  }
}

export async function getJobById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const startTime = Date.now();
  const { id } = req.params;

  try {
    if (!id) throw new ValidationError('Job ID is required', 'id');

    const job = await jobService.getJobById(id);

    if (!job) throw new NotFoundError('Job');

    const duration = Date.now() - startTime;

    controllerLogger.info(
      {
        jobId: id,
        duration,
        category: 'controller_success',
      },
      `Successfully retrieved job: ${id}`
    );

    logUtils.businessEvent('job_retrieved', {
      jobId: id,
      duration,
    });

    res.status(200).json({
      success: true,
      data: job,
    });
  } catch (error) {
    next(error);
  }
}

export async function createJob(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const startTime = Date.now();

  try {
    const job = await jobService.createJob(req.body);
    const duration = Date.now() - startTime;

    logUtils.businessEvent('job_created', {
      jobId: job.id,
      duration,
    });

    res.status(201).json({
      success: true,
      data: job,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateJob(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const startTime = Date.now();
  const { id } = req.params;

  try {
    if (!id) throw new ValidationError('Job ID is required', id);

    const job = await jobService.updateJob(id, req.body);

    if (!job) throw new NotFoundError('Job');

    const duration = Date.now() - startTime;

    logUtils.businessEvent('job_updated', {
      jobId: id,
      changes: req.body,
      duration,
    });

    res.status(200).json({
      success: true,
      data: job,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteJob(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const startTime = Date.now();
  const { id } = req.params;

  try {
    if (!id) throw new ValidationError('Job ID is required', 'id');

    const deleted = await jobService.deleteJob(id);

    if (!deleted) throw new NotFoundError('Job');

    const duration = Date.now() - startTime;

    logUtils.businessEvent('job_deleted', {
      jobId: id,
      duration,
    });

    res.status(200).json({
      success: true,
      message: 'Job deleted successfully',
    });
  } catch (error) {
    next(error);
  }
}
