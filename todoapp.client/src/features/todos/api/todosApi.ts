import apiClient from '../../../shared/api/apiClient';
import {
  createToDoRequestSchema,
  updateToDoRequestSchema,
  paginatedResultSchema,
  toDoSchema,
} from '../schemas/todoSchemas';
import type {
  CreateToDoRequest,
  UpdateToDoRequest,
  PaginatedResult,
  ToDo,
} from '../schemas/todoSchemas';

export type { ToDo, PaginatedResult, CreateToDoRequest, UpdateToDoRequest };

export const todosApi = {
  list: async (page = 1, pageSize = 10, isCompleted?: boolean): Promise<PaginatedResult> => {
    const params: Record<string, unknown> = { page, pageSize };
    if (isCompleted !== undefined) params.isCompleted = isCompleted;
    const res = await apiClient.get('/todos', { params });
    return paginatedResultSchema.parse(res.data);
  },

  getById: async (id: string): Promise<ToDo> => {
    const res = await apiClient.get(`/todos/${id}`);
    return toDoSchema.parse(res.data);
  },

  create: (data: CreateToDoRequest) => {
    const body = createToDoRequestSchema.parse(data);
    return apiClient.post<string>('/todos', body);
  },

  update: (id: string, data: UpdateToDoRequest) => {
    const body = updateToDoRequestSchema.parse(data);
    return apiClient.put(`/todos/${id}`, body);
  },

  delete: (id: string) => apiClient.delete(`/todos/${id}`),
};
