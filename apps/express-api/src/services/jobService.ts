import type { JobData } from '@validators/jobSchema.js';
import { Job } from '../models/jobModel.js';
import { FilterQuery, UpdateQuery } from 'mongoose';

export const jobService = {
  async getAllJobs(filter: FilterQuery<typeof Job> = {}) {
    return await Job.find(filter).exec();
  },

  async getJobById(id: string) {
    return await Job.findById(id).exec();
  },

  async createJob(data: Partial<JobData>) {
    return await Job.create(data);
  },

  async updateJob(id: string, update: UpdateQuery<typeof Job>) {
    return await Job.findByIdAndUpdate(id, update, { new: true }).exec();
  },

  async deleteJob(id: string) {
    return await Job.findByIdAndDelete(id).exec();
  },
};
