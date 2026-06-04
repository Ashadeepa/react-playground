import { useState } from 'react';
import type { Task } from '@/lib/types';

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);

  const add = (title: string) =>
    setTasks(prev => [
      ...prev,
      { id: crypto.randomUUID(), title, done: false },
    ]);

  const remove = (id: string) =>
    setTasks(prev => prev.filter(t => t.id !== id));

  const toggle = (id: string) =>
    setTasks(prev =>
      prev.map(t => (t.id === id ? { ...t, done: !t.done } : t)),
    );

  return { tasks, add, remove, toggle };
}
