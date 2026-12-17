import { Link } from 'react-router-dom';

export default function TaskList({ tasks, onStatusChange, onDelete, disabled = false }) {
  if (tasks.length === 0) {
    return <p>No tasks found.</p>;
  }

  return (
    <ul>
      {tasks.map((task) => {
        const courseObj =
          typeof task.course === 'object' && task.course !== null ? task.course : null;
        const courseId = courseObj ? courseObj.id : task.course;

        return (
          <li key={task.id}>
            <strong>{task.title}</strong>{' '}
            {courseObj ? (
              <Link to={`/courses/${courseObj.id}`}>
                [{courseObj.code} - {courseObj.name}]
              </Link>
            ) : (
              courseId && <Link to={`/courses/${courseId}`}>[Course]</Link>
            )}
            {task.dueDate && (
              <span> | Due: {new Date(task.dueDate).toLocaleDateString()}</span>
            )}
            {' '}
            <select
              value={task.status}
              disabled={disabled}
              onChange={(e) => onStatusChange(task.id, e.target.value)}
            >
              <option value="todo">todo</option>
              <option value="doing">doing</option>
              <option value="done">done</option>
            </select>
            <button type="button" disabled={disabled} onClick={() => onDelete(task.id)}>
              Delete
            </button>
          </li>
        );
      })}
    </ul>
  );
}