import mongoose from 'mongoose';
import { applyIdTransform } from './toJSONTransform.js';

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      minlength: [1, 'Task title must be at least 1 character'],
      maxlength: [120, 'Task title must be at most 120 characters'],
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: [true, 'Course reference is required'],
    },
    status: {
      type: String,
      enum: {
        values: ['todo', 'doing', 'done'],
        message: 'Status must be one of: todo, doing, done',
      },
      default: 'todo',
    },
    dueDate: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

applyIdTransform(taskSchema);

const Task = mongoose.model('Task', taskSchema);

export default Task;