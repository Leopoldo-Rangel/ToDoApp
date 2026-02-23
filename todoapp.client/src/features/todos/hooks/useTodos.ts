import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { todosApi, type ToDo } from '../api/todosApi';
import type { CreateToDoFormValues, UpdateToDoFormValues } from '../schemas/todoSchemas';

export function useTodos(page = 1, pageSize = 20) {
  const qc = useQueryClient();

  const query = useQuery({
    queryKey: ['todos', page, pageSize],
    queryFn: () => todosApi.list(page, pageSize),
  });

  const createMutation = useMutation({
    mutationFn: (data: CreateToDoFormValues) => todosApi.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['todos'] }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateToDoFormValues }) =>
      todosApi.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['todos'] }),
  });

  const toggleMutation = useMutation({
    mutationFn: (todo: ToDo) =>
      todosApi.update(todo.id, {
        title: todo.title,
        dueDate: todo.dueDate,
        isCompleted: !todo.isCompleted,
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['todos'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => todosApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['todos'] }),
  });

  return { query, createMutation, updateMutation, toggleMutation, deleteMutation };
}
