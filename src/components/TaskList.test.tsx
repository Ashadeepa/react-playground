import { render, screen } from '@testing-library/react';
import { TaskList } from './TaskList';
import { TasksProvider } from '@/context/TasksContext';

// Helper: wrap component with required providers
function renderWithProviders(ui: React.ReactElement) {
  return render(ui, {
    wrapper: ({ children }) => <TasksProvider>{children}</TasksProvider>,
  });
}

describe('TaskList', () => {
  it('shows empty message when no tasks', () => {
    renderWithProviders(<TaskList />);
    expect(screen.getByText(/no tasks yet/i)).toBeInTheDocument();
  });
});
