import type { ToDo } from '../../features/todos/api/todosApi';

export const mockTodo: ToDo = {
  id: '11111111-1111-1111-1111-111111111111',
  title: 'Buy groceries',
  dueDate: null,
  isCompleted: false,
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
  completedAt: null,
};

export const mockCompletedTodo: ToDo = {
  ...mockTodo,
  id: '22222222-2222-2222-2222-222222222222',
  title: 'Walk the dog',
  isCompleted: true,
  completedAt: '2024-01-02T10:00:00Z',
};

export const mockTodoWithDueDate = (dueDate: string): ToDo => ({
  ...mockTodo,
  id: '33333333-3333-3333-3333-333333333333',
  dueDate,
});
