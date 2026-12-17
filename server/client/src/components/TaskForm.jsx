import { useState, useEffect } from 'react';

export default function TaskForm({ courses, defaultCourseId = '', onCreate, disabled = false }) {
  const [title, setTitle] = useState('');
  const [courseId, setCourseId] = useState(defaultCourseId || courses[0]?.id || '');
  const [status, setStatus] = useState('todo');
  const [dueDate, setDueDate] = useState('');

  useEffect(() => {
    if (defaultCourseId) {
      setCourseId(defaultCourseId);
    } else if (!courseId && courses.length > 0) {
      setCourseId(courses[0].id);
    }
  }, [defaultCourseId, courses, courseId]);

  async function handleSubmit(e) {
    e.preventDefault();
    const payload = {
      title,
      course: courseId,
      status,
      ...(dueDate ? { dueDate } : {}),
    };
    const created = await onCreate(payload);
    if (created) {
      setTitle('');
      setDueDate('');
      setStatus('todo');
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h3>Add Task</h3>
      <input
        type="text"
        placeholder="Task title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        disabled={disabled || courses.length === 0}
        required
      />
      <select
        value={courseId}
        onChange={(e) => setCourseId(e.target.value)}
        disabled={disabled || Boolean(defaultCourseId) || courses.length === 0}
        required
      >
        <option value="">Select course</option>
        {courses.map((c) => (
          <option key={c.id} value={c.id}>
            {c.code} - {c.name}
          </option>
        ))}
      </select>
      <select
        value={status}
        onChange={(e) => setStatus(e.target.value)}
        disabled={disabled}
      >
        <option value="todo">todo</option>
        <option value="doing">doing</option>
        <option value="done">done</option>
      </select>
      <input
        type="date"
        value={dueDate}
        onChange={(e) => setDueDate(e.target.value)}
        disabled={disabled}
      />
      <button type="submit" disabled={disabled || courses.length === 0}>
        Create Task
      </button>
    </form>
  );
}