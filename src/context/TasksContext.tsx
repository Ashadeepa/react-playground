import { createContext, useContext, type ReactNode } from 'react';
import { useTasks } from '@/hooks/useTasks';

type TasksCtx = ReturnType<typeof useTasks>;
const TasksContext = createContext<TasksCtx | null>(null);

export function TasksProvider({ children }: { children: ReactNode }) {
  const value = useTasks();
  return (
    <TasksContext.Provider value={value}>{children}</TasksContext.Provider>
  );
}

export function useTasksCtx() {
  const v = useContext(TasksContext);
  if (!v) throw new Error('useTasksCtx must be used inside <TasksProvider>');
  return v;
}
