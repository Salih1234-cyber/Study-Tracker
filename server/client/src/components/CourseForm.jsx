import { useState } from 'react';

export default function CourseForm({ onCreate, disabled = false }) {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    const created = await onCreate({ name, code });
    if (created) {
      setName('');
      setCode('');
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h3>Add Course</h3>
      <input
        type="text"
        placeholder="Course name (e.g. Web Programming)"
        value={name}
        onChange={(e) => setName(e.target.value)}
        disabled={disabled}
        required
      />
      <input
        type="text"
        placeholder="Code (e.g. WEB301)"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        disabled={disabled}
        required
      />
      <button type="submit" disabled={disabled}>
        Create Course
      </button>
    </form>
  );
}