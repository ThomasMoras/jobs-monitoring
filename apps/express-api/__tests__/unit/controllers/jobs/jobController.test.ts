import { Request, Response, NextFunction } from 'express';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import {
  getAllJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
} from '@controllers/jobController';
import { jobService } from '@services/jobService';
import { ValidationError } from '@errors/ValidationError';

// Mock the service
jest.mock('@services/jobService', () => ({
  jobService: {
    getAllJobs: jest.fn(),
    getJobById: jest.fn(),
    createJob: jest.fn(),
    updateJob: jest.fn(),
    deleteJob: jest.fn(),
  },
}));

// Mock the logging
jest.mock('@config/logging.ts');

describe('Job Controller', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockNext: NextFunction;
  let mockJson: jest.MockedFunction<any>;
  let mockStatus: jest.MockedFunction<any>;

  beforeEach(() => {
    // Reset all mocks
    jest.clearAllMocks();

    // Setup mock response
    mockJson = jest.fn();
    mockStatus = jest.fn().mockReturnValue({ json: mockJson });

    mockRequest = {};
    mockResponse = {
      status: mockStatus,
      json: mockJson,
    };
    mockNext = jest.fn();
  });

  describe('getAllJobs', () => {
    it('should return all jobs successfully', async () => {
      // Arrange
      const mockJobs = [
        { id: '1', title: 'Job 1', description: 'Description 1' },
        { id: '2', title: 'Job 2', description: 'Description 2' },
      ];
      const mockQuery = { limit: '10', offset: '0' };

      mockRequest.query = mockQuery;
      (jobService.getAllJobs as jest.MockedFunction<any>).mockResolvedValue(
        mockJobs
      );

      // Act
      await getAllJobs(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      // Assert
      expect(jobService.getAllJobs).toHaveBeenCalledWith(mockQuery);
      expect(mockStatus).toHaveBeenCalledWith(200);
      expect(mockJson).toHaveBeenCalledWith({
        success: true,
        count: 2,
        data: mockJobs,
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should handle service errors', async () => {
      // Arrange
      const mockError = new Error('Database connection failed');
      mockRequest.query = {};
      (jobService.getAllJobs as jest.MockedFunction<any>).mockRejectedValue(
        mockError
      );

      // Act
      await getAllJobs(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      // Assert
      expect(mockNext).toHaveBeenCalledWith(mockError);
      expect(mockStatus).not.toHaveBeenCalled();
    });

    it('should return empty array when no jobs found', async () => {
      // Arrange
      mockRequest.query = {};
      (jobService.getAllJobs as jest.MockedFunction<any>).mockResolvedValue([]);

      // Act
      await getAllJobs(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      // Assert
      expect(mockStatus).toHaveBeenCalledWith(200);
      expect(mockJson).toHaveBeenCalledWith({
        success: true,
        count: 0,
        data: [],
      });
    });
  });

  describe('getJobById', () => {
    it('should return job by id successfully', async () => {
      // Arrange
      const jobId = '123';
      const mockJob = {
        id: jobId,
        title: 'Test Job',
        description: 'Test Description',
      };

      mockRequest.params = { id: jobId };
      (jobService.getJobById as jest.MockedFunction<any>).mockResolvedValue(
        mockJob
      );

      // Act
      await getJobById(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      // Assert
      expect(jobService.getJobById).toHaveBeenCalledWith(jobId);
      expect(mockStatus).toHaveBeenCalledWith(200);
      expect(mockJson).toHaveBeenCalledWith({
        success: true,
        data: mockJob,
      });
    });

    it('should throw ValidationError when id is missing', async () => {
      // Arrange
      mockRequest.params = {};

      // Act
      await getJobById(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      // Assert
      expect(mockNext).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Job ID is required',
        })
      );
    });

    it('should throw NotFoundError when job does not exist', async () => {
      // Arrange
      const jobId = '999';
      mockRequest.params = { id: jobId };
      (jobService.getJobById as jest.MockedFunction<any>).mockResolvedValue(
        null
      );

      // Act
      await getJobById(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      // Assert
      expect(mockNext).toHaveBeenCalledWith(
        expect.objectContaining({
          message: expect.stringContaining('Job'),
        })
      );
    });
  });

  describe('createJob', () => {
    it('should create job successfully', async () => {
      // Arrange
      const jobData = { title: 'New Job', description: 'New Description' };
      const createdJob = { id: '123', ...jobData, createdAt: new Date() };

      mockRequest.body = jobData;
      (jobService.createJob as jest.MockedFunction<any>).mockResolvedValue(
        createdJob
      );

      // Act
      await createJob(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      // Assert
      expect(jobService.createJob).toHaveBeenCalledWith(jobData);
      expect(mockStatus).toHaveBeenCalledWith(201);
      expect(mockJson).toHaveBeenCalledWith({
        success: true,
        data: createdJob,
      });
    });

    it('should handle creation errors', async () => {
      // Arrange
      const jobData = { title: 'Invalid Job' };
      const mockError = new ValidationError('Title is required', 'title');

      mockRequest.body = jobData;
      (jobService.createJob as jest.MockedFunction<any>).mockRejectedValue(
        mockError
      );

      // Act
      await createJob(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      // Assert
      expect(mockNext).toHaveBeenCalledWith(mockError);
    });
  });

  describe('updateJob', () => {
    it('should update job successfully', async () => {
      // Arrange
      const jobId = '123';
      const updateData = { title: 'Updated Job' };
      const updatedJob = {
        id: jobId,
        title: 'Updated Job',
        description: 'Old Description',
      };

      mockRequest.params = { id: jobId };
      mockRequest.body = updateData;
      (jobService.updateJob as jest.MockedFunction<any>).mockResolvedValue(
        updatedJob
      );

      // Act
      await updateJob(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      // Assert
      expect(jobService.updateJob).toHaveBeenCalledWith(jobId, updateData);
      expect(mockStatus).toHaveBeenCalledWith(200);
      expect(mockJson).toHaveBeenCalledWith({
        success: true,
        data: updatedJob,
      });
    });

    it('should throw ValidationError when id is missing', async () => {
      // Arrange
      mockRequest.params = {};
      mockRequest.body = { title: 'Updated Job' };

      // Act
      await updateJob(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      // Assert
      expect(mockNext).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Job ID is required',
        })
      );
    });

    it('should throw NotFoundError when job does not exist', async () => {
      // Arrange
      const jobId = '999';
      mockRequest.params = { id: jobId };
      mockRequest.body = { title: 'Updated Job' };
      (jobService.updateJob as jest.MockedFunction<any>).mockResolvedValue(
        null
      );

      // Act
      await updateJob(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      // Assert
      expect(mockNext).toHaveBeenCalledWith(
        expect.objectContaining({
          message: expect.stringContaining('Job'),
        })
      );
    });
  });

  describe('deleteJob', () => {
    it('should delete job successfully', async () => {
      // Arrange
      const jobId = '123';
      mockRequest.params = { id: jobId };
      (jobService.deleteJob as jest.MockedFunction<any>).mockResolvedValue(
        true
      );

      // Act
      await deleteJob(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      // Assert
      expect(jobService.deleteJob).toHaveBeenCalledWith(jobId);
      expect(mockStatus).toHaveBeenCalledWith(200);
      expect(mockJson).toHaveBeenCalledWith({
        success: true,
        message: 'Job deleted successfully',
      });
    });

    it('should throw ValidationError when id is missing', async () => {
      // Arrange
      mockRequest.params = {};

      // Act
      await deleteJob(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      // Assert
      expect(mockNext).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Job ID is required',
        })
      );
    });

    it('should throw NotFoundError when job does not exist', async () => {
      // Arrange
      const jobId = '999';
      mockRequest.params = { id: jobId };
      (jobService.deleteJob as jest.MockedFunction<any>).mockResolvedValue(
        false
      );

      // Act
      await deleteJob(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      // Assert
      expect(mockNext).toHaveBeenCalledWith(
        expect.objectContaining({
          message: expect.stringContaining('Job'),
        })
      );
    });
  });
});
