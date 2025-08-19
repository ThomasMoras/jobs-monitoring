import { Task, type ITask } from '@models/taskModel';
import type { FilterQuery, UpdateQuery } from 'mongoose';

export const taskService = {
  async getTasks(filter: FilterQuery<typeof Task> = {}) {
    return await Task.find(filter).exec();
  },
  async getTask(id: string) {
    return await Task.findById(id).exec();
  },
  async createTask(task: Partial<ITask>) {
    return await Task.create(task);
  },
  async updateTask(id: string, update: UpdateQuery<ITask>) {
    return await Task.findByIdAndUpdate(id, update, { new: true }).exec();
  },
  async deleteTask(id: string) {
    return await Task.findByIdAndDelete(id).exec();
  },
};
