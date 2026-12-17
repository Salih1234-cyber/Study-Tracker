import { useState, useEffect, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getCourseById } from '../api/courses.js';
import { getTasks, createTask, updateTask, deleteTask } from '../api/tasks.js';
import TaskForm from '../components/TaskForm.jsx';
import TaskList from '../components/TaskList.jsx';

export default function CoursePage() {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    const [courseDoc, taskResult] = await Promise.all([
      getCourseById(id),
      getTasks({ course: id, status: statusFilter, page: 1, limit: 50 }),
    ]);
    setCourse(courseDoc);
    setTasks(taskResult.items);
  }, [id, statusFilter]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    loadData()
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [loadData]);

  async function handleCreateTask(payload) {
    setSubmitting(true);
    setError('');
    try {
      const created = await createTask({ ...payload, course: id });
      setTasks((prev) => [created, ...prev]);
      return created;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStatusChange(taskId, nextStatus) {
    setSubmitting(true);
    setError('');
    try {
      const updated = await updateTask(taskId, { status: nextStatus });
      setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteTask(taskId) {
    setSubmitting(true);
    setError('');
    try {
      await deleteTask(taskId);
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main>
      <p>
        <Link to="/">Back to all tasks</Link>
      </p>

      {error && (
        <div role="alert">
          <strong>Error:</strong> {error}
        </div>
      )}

      {loading && <p>Loading course...</p>}

      {course && (
        <>
          <h1>
            {course.code} — {course.name}
          </h1>

          <TaskForm
            courses={[course]}
            defaultCourseId={course.id}
            onCreate={handleCreateTask}
            disabled={submitting}
          />

          <div>
            <label>
              Filter by status:{' '}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="">All</option>
                <option value="todo">todo</option>
                <option value="doing">doing</option>
                <option value="done">done</option>
              </select>
            </label>
          </div>

          <TaskList
            tasks={tasks}
            onStatusChange={handleStatusChange}
            onDelete={handleDeleteTask}
            disabled={submitting}
          />
        </>
      )}
    </main>
  );
}