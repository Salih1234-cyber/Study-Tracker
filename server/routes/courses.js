import { Router } from 'express';
import mongoose from 'mongoose';
import Course from '../models/Course.js';
import Task from '../models/Task.js';
import HttpError from '../middleware/HttpError.js';

const router = Router();

function ensureValidObjectId(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new HttpError(400, 'Invalid id');
  }
}

function pickCourseFields(body = {}, allowPartial = false) {
  const data = {};
  if (!allowPartial || Object.prototype.hasOwnProperty.call(body, 'name')) {
    data.name = body.name;
  }
  if (!allowPartial || Object.prototype.hasOwnProperty.call(body, 'code')) {
    data.code = body.code;
  }
  return data;
}

router.get('/', async (_req, res) => {
  const courses = await Course.find().sort({ createdAt: -1 });
  res.status(200).json(courses);
});

router.get('/:id', async (req, res) => {
  ensureValidObjectId(req.params.id);
  const course = await Course.findById(req.params.id);
  if (!course) {
    throw new HttpError(404, 'Course not found');
  }
  res.status(200).json(course);
});

router.post('/', async (req, res) => {
  const payload = pickCourseFields(req.body, false);
  const created = await Course.create(payload);
  res.status(201).json(created);
});

router.patch('/:id', async (req, res) => {
  ensureValidObjectId(req.params.id);
  const updates = pickCourseFields(req.body, true);

  const updated = await Course.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
    context: 'query',
  });

  if (!updated) {
    throw new HttpError(404, 'Course not found');
  }

  res.status(200).json(updated);
});

router.delete('/:id', async (req, res) => {
  ensureValidObjectId(req.params.id);

  const course = await Course.findById(req.params.id);
  if (!course) {
    throw new HttpError(404, 'Course not found');
  }

  const taskCount = await Task.countDocuments({ course: course._id });
  if (taskCount > 0) {
    throw new HttpError(409, 'Cannot delete a course that still has tasks');
  }

  await Course.findByIdAndDelete(req.params.id);
  res.status(204).send();
});

export default router;