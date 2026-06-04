import { TaskItem } from './TaskItem';
import { useTasksCtx } from '@/context/TasksContext';

export function TaskList() {
  const { tasks, toggle, remove } = useTasksCtx();
  if (tasks.length === 0) return <p>No tasks yet — add one above.</p>;
  return (
    <ul>
      {tasks.map(t => (
        <TaskItem key={t.id} task={t} onToggle={toggle} onRemove={remove} />
      ))}
    </ul>
  );
}
