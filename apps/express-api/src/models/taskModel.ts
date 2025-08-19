import { Schema, model, type Document, type Model } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';
import type { taskData } from '@validators/taskSchema';

export type ITask = taskData & Document;

const taskSchema = new Schema<ITask>(
  {
    id: {
      type: String,
      default: uuidv4,
      unique: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    due: Date,
    notes: String,
  },
  {
    timestamps: true,
  }
);

export const Task: Model<ITask> = model<ITask>('Task', taskSchema);
