import { useState } from 'react';
import { useTasksCtx } from '@/context/TasksContext';

export function AddTask() {
  const [title, setTitle] = useState('');
  const { add } = useTasksCtx();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    add(title.trim());
    setTitle('');
  };

  return (
    <form onSubmit={submit}>
      <input
        value={title}
        onChange={e => setTitle(e.target.value)}
        placeholder="What needs doing?"
      />
      <button type="submit">Add</button>
    </form>
  );
}
