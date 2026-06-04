import { renderHook, act } from '@testing-library/react';
import { useTasks } from './useTasks';

describe('useTasks', () => {
  it('starts with an empty task list', () => {
    const { result } = renderHook(() => useTasks());
    expect(result.current.tasks).toEqual([]);
  });

  it('adds a task', () => {
    const { result } = renderHook(() => useTasks());

    act(() => {
      result.current.add('Write tests');
    });

    expect(result.current.tasks).toHaveLength(1);
    expect(result.current.tasks[0].title).toBe('Write tests');
    expect(result.current.tasks[0].done).toBe(false);
  });

  it('removes a task by id', () => {
    const { result } = renderHook(() => useTasks());

    act(() => result.current.add('Task A'));
    act(() => result.current.add('Task B'));
    const idToRemove = result.current.tasks[0].id;

    act(() => result.current.remove(idToRemove));

    expect(result.current.tasks).toHaveLength(1);
    expect(result.current.tasks[0].title).toBe('Task B');
  });

  it('toggles done state', () => {
    const { result } = renderHook(() => useTasks());

    act(() => result.current.add('Toggle me'));
    const id = result.current.tasks[0].id;

    act(() => result.current.toggle(id));
    expect(result.current.tasks[0].done).toBe(true);

    act(() => result.current.toggle(id));
    expect(result.current.tasks[0].done).toBe(false);
  });
});
