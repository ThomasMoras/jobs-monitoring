import mongoose, { Document, Model, Schema } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';
import type { JobData } from '@validators/jobSchema';

export type IJob = JobData & Document;

const jobSchema = new Schema<IJob>(
  {
    id: {
      type: String,
      default: uuidv4,
      unique: true,
      index: true,
    },
    title: { type: String, required: true },
    company: { type: String, required: true },
    location: { type: String, required: true },
    jobUrl: { type: String, required: true },
    status: { type: String, required: true },
    priority: { type: String, required: true },
    contactEmail: { type: String, required: true },
  },
  { timestamps: true }
);

export const Job: Model<IJob> = mongoose.model<IJob>('Job', jobSchema);
