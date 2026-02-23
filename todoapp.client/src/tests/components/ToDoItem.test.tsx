import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import dayjs from 'dayjs';

import { ToDoItem } from '../../features/todos/components/ToDoItem';
import { mockTodo, mockCompletedTodo, mockTodoWithDueDate } from '../utils/fixtures';

describe('ToDoItem', () => {
  const onDelete = vi.fn();
  const onToggle = vi.fn();
  const onEdit = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the todo title', () => {
    render(<ToDoItem todo={mockTodo} onDelete={onDelete} onToggle={onToggle} onEdit={onEdit} />);
    expect(screen.getByTestId('todo-title')).toHaveTextContent(mockTodo.title);
  });

  it('strikes through title when completed', () => {
    render(
      <ToDoItem todo={mockCompletedTodo} onDelete={onDelete} onToggle={onToggle} onEdit={onEdit} />
    );
    expect(screen.getByTestId('todo-title')).toHaveClass('line-through');
  });

  it('calls onToggle when checkbox is clicked', () => {
    render(<ToDoItem todo={mockTodo} onDelete={onDelete} onToggle={onToggle} onEdit={onEdit} />);
    fireEvent.click(screen.getByTestId('toggle-checkbox'));
    expect(onToggle).toHaveBeenCalledWith(mockTodo);
  });

  it('calls onEdit when Edit button is clicked', () => {
    render(<ToDoItem todo={mockTodo} onDelete={onDelete} onToggle={onToggle} onEdit={onEdit} />);
    fireEvent.click(screen.getByTestId('edit-btn'));
    expect(onEdit).toHaveBeenCalledWith(mockTodo);
  });

  it('shows delete confirmation before deleting', () => {
    render(<ToDoItem todo={mockTodo} onDelete={onDelete} onToggle={onToggle} onEdit={onEdit} />);
    fireEvent.click(screen.getByTestId('delete-btn'));
    expect(screen.getByText(/delete\?/i)).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('confirm-delete-btn'));
    expect(onDelete).toHaveBeenCalledWith(mockTodo.id);
  });

  it('cancels delete confirmation when No is clicked', () => {
    render(<ToDoItem todo={mockTodo} onDelete={onDelete} onToggle={onToggle} onEdit={onEdit} />);
    fireEvent.click(screen.getByTestId('delete-btn'));
    fireEvent.click(screen.getByTestId('cancel-delete-btn'));
    expect(onDelete).not.toHaveBeenCalled();
    expect(screen.queryByText(/delete\?/i)).not.toBeInTheDocument();
  });

  it('shows "Overdue" for a past due date', () => {
    const todo = mockTodoWithDueDate(dayjs().subtract(1, 'day').format('YYYY-MM-DD'));
    render(<ToDoItem todo={todo} onDelete={onDelete} onToggle={onToggle} onEdit={onEdit} />);
    expect(screen.getByTestId('due-date-badge')).toHaveTextContent(/overdue/i);
  });

  it('shows "Due today" for today\'s due date', () => {
    const todo = mockTodoWithDueDate(dayjs().format('YYYY-MM-DD'));
    render(<ToDoItem todo={todo} onDelete={onDelete} onToggle={onToggle} onEdit={onEdit} />);
    expect(screen.getByTestId('due-date-badge')).toHaveTextContent(/due today/i);
  });

  it('hides due date badge when todo is completed', () => {
    const todo = {
      ...mockTodoWithDueDate(dayjs().subtract(1, 'day').format('YYYY-MM-DD')),
      isCompleted: true,
    };
    render(<ToDoItem todo={todo} onDelete={onDelete} onToggle={onToggle} onEdit={onEdit} />);
    expect(screen.queryByTestId('due-date-badge')).not.toBeInTheDocument();
  });
});
