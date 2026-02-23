import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import dayjs from 'dayjs';

import { ToDoForm } from '../../features/todos/components/ToDoForm';
import { mockTodo } from '../utils/fixtures';

describe('ToDoForm — create mode', () => {
  const onSave = vi.fn();
  const onCancel = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders title input and Add button', () => {
    render(<ToDoForm mode="create" onSave={onSave} onCancel={onCancel} />);
    expect(screen.getByTestId('title-input')).toBeInTheDocument();
    expect(screen.getByTestId('submit-btn')).toHaveTextContent('Add');
  });

  it('does not render the Completed checkbox', () => {
    render(<ToDoForm mode="create" onSave={onSave} onCancel={onCancel} />);
    expect(screen.queryByTestId('completed-checkbox')).not.toBeInTheDocument();
  });

  it('shows validation error when submitted with empty title', async () => {
    const user = userEvent.setup();
    render(<ToDoForm mode="create" onSave={onSave} onCancel={onCancel} />);
    await user.click(screen.getByTestId('submit-btn'));
    expect(await screen.findByText(/title is required/i)).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });

  it('shows validation error for a past due date', async () => {
    const user = userEvent.setup();
    render(<ToDoForm mode="create" onSave={onSave} onCancel={onCancel} />);
    await user.type(screen.getByTestId('title-input'), 'My task');
    const yesterday = dayjs().subtract(1, 'day').format('YYYY-MM-DD');
    await user.type(screen.getByTestId('dueDate-input'), yesterday);
    await user.click(screen.getByTestId('submit-btn'));
    expect(await screen.findByText(/due date cannot be in the past/i)).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });

  it('calls onSave with valid data', async () => {
    const user = userEvent.setup();
    render(<ToDoForm mode="create" onSave={onSave} onCancel={onCancel} />);
    await user.type(screen.getByTestId('title-input'), 'New task');
    await user.click(screen.getByTestId('submit-btn'));
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ title: 'New task' }));
  });

  it('calls onCancel when Cancel is clicked', async () => {
    const user = userEvent.setup();
    render(<ToDoForm mode="create" onSave={onSave} onCancel={onCancel} />);
    await user.click(screen.getByTestId('cancel-btn'));
    expect(onCancel).toHaveBeenCalled();
  });
});

describe('ToDoForm — edit mode', () => {
  const onSave = vi.fn();
  const onCancel = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders Update button and prefills title', () => {
    render(<ToDoForm mode="edit" initial={mockTodo} onSave={onSave} onCancel={onCancel} />);
    expect(screen.getByTestId('title-input')).toHaveValue(mockTodo.title);
    expect(screen.getByTestId('submit-btn')).toHaveTextContent('Update');
  });

  it('renders the Completed checkbox', () => {
    render(<ToDoForm mode="edit" initial={mockTodo} onSave={onSave} onCancel={onCancel} />);
    expect(screen.getByTestId('completed-checkbox')).toBeInTheDocument();
  });

  it('calls onSave with updated title', async () => {
    const user = userEvent.setup();
    render(<ToDoForm mode="edit" initial={mockTodo} onSave={onSave} onCancel={onCancel} />);
    const titleInput = screen.getByTestId('title-input');
    await user.clear(titleInput);
    await user.type(titleInput, 'Updated title');
    await user.click(screen.getByTestId('submit-btn'));
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ title: 'Updated title' }));
  });

  it('allows saving with a past due date (no validation in edit mode)', async () => {
    const user = userEvent.setup();
    const todoWithPastDate = {
      ...mockTodo,
      dueDate: dayjs().subtract(5, 'day').format('YYYY-MM-DD'),
    };
    render(<ToDoForm mode="edit" initial={todoWithPastDate} onSave={onSave} onCancel={onCancel} />);
    await user.click(screen.getByTestId('submit-btn'));
    expect(onSave).toHaveBeenCalled();
    expect(screen.queryByText(/due date cannot be in the past/i)).not.toBeInTheDocument();
  });

  it('shows validation error when title is cleared', async () => {
    const user = userEvent.setup();
    render(<ToDoForm mode="edit" initial={mockTodo} onSave={onSave} onCancel={onCancel} />);
    await user.clear(screen.getByTestId('title-input'));
    await user.click(screen.getByTestId('submit-btn'));
    expect(await screen.findByText(/title is required/i)).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });
});
