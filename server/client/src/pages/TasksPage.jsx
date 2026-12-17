import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getCourses, createCourse, deleteCourse } from '../api/courses.js';
import { getTasks, createTask, updateTask, deleteTask } from '../api/tasks.js';
import CourseForm from '../components/CourseForm.jsx';
import TaskForm from '../components/TaskForm.jsx';
import TaskList from '../components/TaskList.jsx';

const PAGE_LIMIT = 10;

export default function TasksPage() {
  const [courses, setCourses] = useState([]);
  const [tasksData, setTasksData] = useState({
    items: [],
    page: 1,
    limit: PAGE_LIMIT,
    total: 0,
  });

  const [statusFilter, setStatusFilter] = useState('');
  const [courseFilter, setCourseFilter] = useState('');
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const loadCourses = useCallback(async () => {
    const list = await getCourses();
    setCourses(list);
  }, []);

  const loadTasks = useCallback(async () => {
    const data = await getTasks({
      status: statusFilter,
      course: courseFilter,
      page,
      limit: PAGE_LIMIT,
    });
    setTasksData(data);
  }, [statusFilter, courseFilter, page]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    Promise.all([loadCourses(), loadTasks()])
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [loadCourses, loadTasks]);

  async function handleCreateCourse(payload) {
    setSubmitting(true);
    setError('');
    try {
      const created = await createCourse(payload);
      setCourses((prev) => [created, ...prev]);
      return created;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteCourse(id) {
    setSubmitting(true);
    setError('');
    try {
      await deleteCourse(id);
      setCourses((prev) => prev.filter((c) => c.id !== id));
      if (courseFilter === id) {
        setCourseFilter('');
        setPage(1);
      }
      await loadTasks();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCreateTask(payload) {
    setSubmitting(true);
    setError('');
    try {
      const created = await createTask(payload);
      setPage(1);
      await loadTasks();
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
      setTasksData((prev) => ({
        ...prev,
        items: prev.items.map((item) => (item.id === taskId ? updated : item)),
      }));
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
      await loadTasks();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  const totalPages = Math.max(1, Math.ceil(tasksData.total / tasksData.limit));

  return (
    <main>
      <h1>Study Tracker — Tasks</h1>

      {error && (
        <div role="alert">
          <strong>Error:</strong> {error}
        </div>
      )}

      {loading && <p>Loading...</p>}

      <section>
        <h2>Courses</h2>
        <CourseForm onCreate={handleCreateCourse} disabled={submitting} />
        <ul>
          {courses.map((course) => (
            <li key={course.id}>
              <Link to={`/courses/${course.id}`}>
                {course.code} — {course.name}
              </Link>{' '}
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleDeleteCourse(course.id)}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      </section>

      <hr />

      <section>
        <h2>Tasks</h2>
        <TaskForm
          courses={courses}
          defaultCourseId={courseFilter}
          onCreate={handleCreateTask}
          disabled={submitting}
        />

        <div>
          <label>
            Status:{' '}
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All</option>
              <option value="todo">todo</option>
              <option value="doing">doing</option>
              <option value="done">done</option>
            </select>
          </label>

          <label>
            {' '}
            Course:{' '}
            <select
              value={courseFilter}
              onChange={(e) => {
                setCourseFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All Courses</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} - {c.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <TaskList
          tasks={tasksData.items}
          onStatusChange={handleStatusChange}
          onDelete={handleDeleteTask}
          disabled={submitting}
        />

        <div>
          <button
            type="button"
            disabled={page <= 1 || loading}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Previous
          </button>
          <span>
            {' '}
            Page {tasksData.page} of {totalPages} (Total: {tasksData.total}){' '}
          </span>
          <button
            type="button"
            disabled={page >= totalPages || loading}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Next
          </button>
        </div>
      </section>
    </main>
  );
}