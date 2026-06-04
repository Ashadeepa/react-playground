import { AddTask } from '@/components/AddTask';
import { TaskList } from '@/components/TaskList';

export function TasksPage() {
  return (
    <section>
      <h1>Tasks</h1>
      <AddTask />
      <TaskList />
    </section>
  );
}
