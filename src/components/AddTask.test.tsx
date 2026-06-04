import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AddTask } from './AddTask';
import { TasksProvider } from '@/context/TasksContext';

function renderWithProviders(ui: React.ReactElement) {
  return render(ui, {
    wrapper: ({ children }) => <TasksProvider>{children}</TasksProvider>,
  });
}

describe('AddTask', () => {
  it('renders the input and submit button', () => {
    renderWithProviders(<AddTask />);
    expect(screen.getByPlaceholderText(/what needs doing/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /add/i })).toBeInTheDocument();
  });

  it('clears the input after submitting', async () => {
    renderWithProviders(<AddTask />);
    const input = screen.getByPlaceholderText(/what needs doing/i);

    await userEvent.type(input, 'New task');
    await userEvent.click(screen.getByRole('button', { name: /add/i }));

    expect(input).toHaveValue('');
  });

  it('does not submit when input is empty', async () => {
    renderWithProviders(<AddTask />);
    const input = screen.getByPlaceholderText(/what needs doing/i);

    // Input is empty, click submit
    await userEvent.click(screen.getByRole('button', { name: /add/i }));

    // Input should still be empty (no error, just no-op)
    expect(input).toHaveValue('');
  });

  it('does not submit when input is only whitespace', async () => {
    renderWithProviders(<AddTask />);
    const input = screen.getByPlaceholderText(/what needs doing/i);

    await userEvent.type(input, '   ');
    await userEvent.click(screen.getByRole('button', { name: /add/i }));

    // Input is not cleared because nothing valid was submitted
    expect(input).toHaveValue('   ');
  });
});
