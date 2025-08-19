import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { getAllJobs, getJobById, createJob, updateJob, deleteJob, } from '@controllers/jobController';
import { jobService } from '@services/jobService';
import { ValidationError } from '@errors/ValidationError';
jest.mock('@services/jobService', () => ({
    jobService: {
        getAllJobs: jest.fn(),
        getJobById: jest.fn(),
        createJob: jest.fn(),
        updateJob: jest.fn(),
        deleteJob: jest.fn(),
    },
}));
jest.mock('@config/logging.ts');
describe('Job Controller', () => {
    let mockRequest;
    let mockResponse;
    let mockNext;
    let mockJson;
    let mockStatus;
    beforeEach(() => {
        jest.clearAllMocks();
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
            const mockJobs = [
                { id: '1', title: 'Job 1', description: 'Description 1' },
                { id: '2', title: 'Job 2', description: 'Description 2' },
            ];
            const mockQuery = { limit: '10', offset: '0' };
            mockRequest.query = mockQuery;
            jobService.getAllJobs.mockResolvedValue(mockJobs);
            await getAllJobs(mockRequest, mockResponse, mockNext);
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
            const mockError = new Error('Database connection failed');
            mockRequest.query = {};
            jobService.getAllJobs.mockRejectedValue(mockError);
            await getAllJobs(mockRequest, mockResponse, mockNext);
            expect(mockNext).toHaveBeenCalledWith(mockError);
            expect(mockStatus).not.toHaveBeenCalled();
        });
        it('should return empty array when no jobs found', async () => {
            mockRequest.query = {};
            jobService.getAllJobs.mockResolvedValue([]);
            await getAllJobs(mockRequest, mockResponse, mockNext);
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
            const jobId = '123';
            const mockJob = {
                id: jobId,
                title: 'Test Job',
                description: 'Test Description',
            };
            mockRequest.params = { id: jobId };
            jobService.getJobById.mockResolvedValue(mockJob);
            await getJobById(mockRequest, mockResponse, mockNext);
            expect(jobService.getJobById).toHaveBeenCalledWith(jobId);
            expect(mockStatus).toHaveBeenCalledWith(200);
            expect(mockJson).toHaveBeenCalledWith({
                success: true,
                data: mockJob,
            });
        });
        it('should throw ValidationError when id is missing', async () => {
            mockRequest.params = {};
            await getJobById(mockRequest, mockResponse, mockNext);
            expect(mockNext).toHaveBeenCalledWith(expect.objectContaining({
                message: 'Job ID is required',
            }));
        });
        it('should throw NotFoundError when job does not exist', async () => {
            const jobId = '999';
            mockRequest.params = { id: jobId };
            jobService.getJobById.mockResolvedValue(null);
            await getJobById(mockRequest, mockResponse, mockNext);
            expect(mockNext).toHaveBeenCalledWith(expect.objectContaining({
                message: expect.stringContaining('Job'),
            }));
        });
    });
    describe('createJob', () => {
        it('should create job successfully', async () => {
            const jobData = { title: 'New Job', description: 'New Description' };
            const createdJob = { id: '123', ...jobData, createdAt: new Date() };
            mockRequest.body = jobData;
            jobService.createJob.mockResolvedValue(createdJob);
            await createJob(mockRequest, mockResponse, mockNext);
            expect(jobService.createJob).toHaveBeenCalledWith(jobData);
            expect(mockStatus).toHaveBeenCalledWith(201);
            expect(mockJson).toHaveBeenCalledWith({
                success: true,
                data: createdJob,
            });
        });
        it('should handle creation errors', async () => {
            const jobData = { title: 'Invalid Job' };
            const mockError = new ValidationError('Title is required', 'title');
            mockRequest.body = jobData;
            jobService.createJob.mockRejectedValue(mockError);
            await createJob(mockRequest, mockResponse, mockNext);
            expect(mockNext).toHaveBeenCalledWith(mockError);
        });
    });
    describe('updateJob', () => {
        it('should update job successfully', async () => {
            const jobId = '123';
            const updateData = { title: 'Updated Job' };
            const updatedJob = {
                id: jobId,
                title: 'Updated Job',
                description: 'Old Description',
            };
            mockRequest.params = { id: jobId };
            mockRequest.body = updateData;
            jobService.updateJob.mockResolvedValue(updatedJob);
            await updateJob(mockRequest, mockResponse, mockNext);
            expect(jobService.updateJob).toHaveBeenCalledWith(jobId, updateData);
            expect(mockStatus).toHaveBeenCalledWith(200);
            expect(mockJson).toHaveBeenCalledWith({
                success: true,
                data: updatedJob,
            });
        });
        it('should throw ValidationError when id is missing', async () => {
            mockRequest.params = {};
            mockRequest.body = { title: 'Updated Job' };
            await updateJob(mockRequest, mockResponse, mockNext);
            expect(mockNext).toHaveBeenCalledWith(expect.objectContaining({
                message: 'Job ID is required',
            }));
        });
        it('should throw NotFoundError when job does not exist', async () => {
            const jobId = '999';
            mockRequest.params = { id: jobId };
            mockRequest.body = { title: 'Updated Job' };
            jobService.updateJob.mockResolvedValue(null);
            await updateJob(mockRequest, mockResponse, mockNext);
            expect(mockNext).toHaveBeenCalledWith(expect.objectContaining({
                message: expect.stringContaining('Job'),
            }));
        });
    });
    describe('deleteJob', () => {
        it('should delete job successfully', async () => {
            const jobId = '123';
            mockRequest.params = { id: jobId };
            jobService.deleteJob.mockResolvedValue(true);
            await deleteJob(mockRequest, mockResponse, mockNext);
            expect(jobService.deleteJob).toHaveBeenCalledWith(jobId);
            expect(mockStatus).toHaveBeenCalledWith(200);
            expect(mockJson).toHaveBeenCalledWith({
                success: true,
                message: 'Job deleted successfully',
            });
        });
        it('should throw ValidationError when id is missing', async () => {
            mockRequest.params = {};
            await deleteJob(mockRequest, mockResponse, mockNext);
            expect(mockNext).toHaveBeenCalledWith(expect.objectContaining({
                message: 'Job ID is required',
            }));
        });
        it('should throw NotFoundError when job does not exist', async () => {
            const jobId = '999';
            mockRequest.params = { id: jobId };
            jobService.deleteJob.mockResolvedValue(false);
            await deleteJob(mockRequest, mockResponse, mockNext);
            expect(mockNext).toHaveBeenCalledWith(expect.objectContaining({
                message: expect.stringContaining('Job'),
            }));
        });
    });
});
//# sourceMappingURL=jobController.test.js.map