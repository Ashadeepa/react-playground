import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TaskItem } from './TaskItem';

describe('TaskItem', () => {
  const task = { id: '1', title: 'Buy milk', done: false };

  it('renders the task title', () => {
    render(
      <TaskItem task={task} onToggle={vi.fn()} onRemove={vi.fn()} />
    );
    expect(screen.getByText('Buy milk')).toBeInTheDocument();
  });

  it('calls onToggle when checkbox clicked', async () => {
    const onToggle = vi.fn();
    render(
      <TaskItem task={task} onToggle={onToggle} onRemove={vi.fn()} />
    );
    await userEvent.click(screen.getByRole('checkbox'));
    expect(onToggle).toHaveBeenCalledWith('1');
  });

  it('calls onRemove when button clicked', async () => {
    const onRemove = vi.fn();
    render(
      <TaskItem task={task} onToggle={vi.fn()} onRemove={onRemove} />
    );
    await userEvent.click(
      screen.getByRole('button', { name: /remove/i })
    );
    expect(onRemove).toHaveBeenCalledWith('1');
  });

  it('shows line-through when task is done', () => {
    const doneTask = { ...task, done: true };
    render(
      <TaskItem task={doneTask} onToggle={vi.fn()} onRemove={vi.fn()} />
    );
    expect(screen.getByText('Buy milk')).toHaveStyle(
      'text-decoration: line-through'
    );
  });
});
