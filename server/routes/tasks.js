import { Router } from 'express';
import mongoose from 'mongoose';
import Task from '../models/Task.js';
import Course from '../models/Course.js';
import HttpError from '../middleware/HttpError.js';

const router = Router();

const ALLOWED_STATUSES = new Set(['todo', 'doing', 'done']);

function ensureValidObjectId(id, message = 'Invalid id') {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new HttpError(400, message);
  }
}

function parsePositiveInt(rawValue, fallback, max = Infinity, label = 'param') {
  if (rawValue === undefined) {
    return fallback;
  }
  if (!/^\d+$/.test(String(rawValue))) {
    throw new HttpError(400, `Invalid ${label}`);
  }
  const num = Number(rawValue);
  if (!Number.isSafeInteger(num) || num < 1 || num > max) {
    throw new HttpError(400, `Invalid ${label}`);
  }
  return num;
}

router.get('/', async (req, res) => {
  const filter = {};

  if (req.query.status !== undefined) {
    if (!ALLOWED_STATUSES.has(req.query.status)) {
      throw new HttpError(400, 'Invalid status filter');
    }
    filter.status = req.query.status;
  }

  if (req.query.course !== undefined) {
    ensureValidObjectId(req.query.course, 'Invalid course id');
    filter.course = req.query.course;
  }

  const page = parsePositiveInt(req.query.page, 1, Infinity, 'page');
  const limit = parsePositiveInt(req.query.limit, 10, 50, 'limit');
  const skip = (page - 1) * limit;

  const [total, items] = await Promise.all([
    Task.countDocuments(filter),
    Task.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('course', 'name code'),
  ]);

  res.status(200).json({
    items,
    page,
    limit,
    total,
  });
});

router.get('/:id', async (req, res) => {
  ensureValidObjectId(req.params.id);
  const task = await Task.findById(req.params.id).populate('course', 'name code');
  if (!task) {
    throw new HttpError(404, 'Task not found');
  }
  res.status(200).json(task);
});

router.post('/', async (req, res) => {
  const { title, course, status, dueDate } = req.body ?? {};

  if (!course || !mongoose.Types.ObjectId.isValid(course)) {
    throw new HttpError(400, 'Valid course id is required');
  }

  const existingCourse = await Course.findById(course);
  if (!existingCourse) {
    throw new HttpError(404, 'Referenced course does not exist');
  }

  const payload = {
    title,
    course: existingCourse._id,
  };
  if (status !== undefined) {
    payload.status = status;
  }
  if (dueDate !== undefined) {
    payload.dueDate = dueDate;
  }

  const created = await Task.create(payload);
  await created.populate('course', 'name code');
  res.status(201).json(created);
});

router.patch('/:id', async (req, res) => {
  ensureValidObjectId(req.params.id);

  const updates = {};
  if (Object.prototype.hasOwnProperty.call(req.body ?? {}, 'title')) {
    updates.title = req.body.title;
  }
  if (Object.prototype.hasOwnProperty.call(req.body ?? {}, 'status')) {
    updates.status = req.body.status;
  }
  if (Object.prototype.hasOwnProperty.call(req.body ?? {}, 'dueDate')) {
    updates.dueDate = req.body.dueDate;
  }

  const updated = await Task.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
    context: 'query',
  }).populate('course', 'name code');

  if (!updated) {
    throw new HttpError(404, 'Task not found');
  }

  res.status(200).json(updated);
});

router.delete('/:id', async (req, res) => {
  ensureValidObjectId(req.params.id);
  const deleted = await Task.findByIdAndDelete(req.params.id);
  if (!deleted) {
    throw new HttpError(404, 'Task not found');
  }
  res.status(204).send();
});

export default router;