import mongoose from 'mongoose';
import Course from './models/Course.js';
import Task from './models/Task.js';

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error('MONGODB_URI is required to run seed.js');
  process.exit(1);
}

const seedCourses = [
  { name: 'Web Programming', code: 'WEB301' },
  { name: 'Computer Networks', code: 'NET302' },
  { name: 'Database Systems', code: 'DBS303' },
];

async function runSeed() {
  try {
    await mongoose.connect(uri);

    const courseMap = new Map();
    for (const item of seedCourses) {
      const course = await Course.findOneAndUpdate(
        { code: item.code },
        { $setOnInsert: { name: item.name, code: item.code } },
        { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
      );
      courseMap.set(course.code, course);
    }

    const seedTasks = [
      { title: 'Design Express router structure', courseCode: 'WEB301', status: 'done' },
      { title: 'Configure nginx reverse proxy', courseCode: 'WEB301', status: 'doing' },
      { title: 'Test pagination and error codes', courseCode: 'WEB301', status: 'todo' },
      { title: 'Analyze TCP handshake in Wireshark', courseCode: 'NET302', status: 'todo' },
      { title: 'Review subnetting exercises', courseCode: 'NET302', status: 'doing' },
      { title: 'Normalize schema relations', courseCode: 'DBS303', status: 'done' },
    ];

    for (const t of seedTasks) {
      const targetCourse = courseMap.get(t.courseCode);
      if (!targetCourse) continue;

      const exists = await Task.findOne({ title: t.title, course: targetCourse._id });
      if (!exists) {
        await Task.create({
          title: t.title,
          course: targetCourse._id,
          status: t.status,
        });
      }
    }

    console.log('Seed completed idempotently.');
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

runSeed();