import { useState } from 'react';

import { useTodos } from '../hooks/useTodos';
import { ToDoItem } from '../components/ToDoItem';
import { ToDoForm } from '../components/ToDoForm';
import type { ToDo } from '../api/todosApi';

const PAGE_SIZE = 10;

function ChevronLeft() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 20"
      fill="currentColor"
      className="size-4"
    >
      <path
        fillRule="evenodd"
        d="M11.78 5.22a.75.75 0 0 1 0 1.06L8.06 10l3.72 3.72a.75.75 0 1 1-1.06 1.06l-4.25-4.25a.75.75 0 0 1 0-1.06l4.25-4.25a.75.75 0 0 1 1.06 0Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function ChevronRight() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 20"
      fill="currentColor"
      className="size-4"
    >
      <path
        fillRule="evenodd"
        d="M8.22 5.22a.75.75 0 0 1 1.06 0l4.25 4.25a.75.75 0 0 1 0 1.06l-4.25 4.25a.75.75 0 0 1-1.06-1.06L11.94 10 8.22 6.28a.75.75 0 0 1 0-1.06Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export function TodosPage() {
  const [page, setPage] = useState(1);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<ToDo | null>(null);
  const { query, createMutation, updateMutation, toggleMutation, deleteMutation } = useTodos(
    page,
    PAGE_SIZE
  );
  const { data, isLoading } = query;

  const totalPages = data ? Math.ceil(data.totalCount / PAGE_SIZE) : 1;
  const hasPrev = page > 1;
  const hasNext = page < totalPages;

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <span className="text-sm text-slate-400">Loading...</span>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-slate-800">
          My ToDos
          {data && (
            <span className="ml-2 text-sm font-normal text-slate-400">({data.totalCount})</span>
          )}
        </h2>
        <button
          onClick={() => {
            setAdding(true);
            setEditing(null);
          }}
          disabled={adding}
          className="btn-primary"
        >
          + New ToDo
        </button>
      </div>

      {adding && (
        <div className="mb-4">
          <ToDoForm
            mode="create"
            onSave={(d) => createMutation.mutate(d, { onSuccess: () => setAdding(false) })}
            onCancel={() => setAdding(false)}
          />
        </div>
      )}

      <ul className="space-y-2">
        {data?.items.map((todo) =>
          editing?.id === todo.id ? (
            <li key={todo.id}>
              <ToDoForm
                mode="edit"
                initial={todo}
                onSave={(d) =>
                  updateMutation.mutate(
                    { id: todo.id, data: d },
                    { onSuccess: () => setEditing(null) }
                  )
                }
                onCancel={() => setEditing(null)}
              />
            </li>
          ) : (
            <ToDoItem
              key={todo.id}
              todo={todo}
              onDelete={(id) => deleteMutation.mutate(id)}
              onToggle={(t) => toggleMutation.mutate(t)}
              onEdit={(t) => {
                setEditing(t);
                setAdding(false);
              }}
            />
          )
        )}
      </ul>

      {data?.items.length === 0 && !adding && (
        <p className="text-center text-sm text-slate-400 py-12">No ToDos yet. Add one above!</p>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 mt-6">
          <button
            onClick={() => setPage((p) => p - 1)}
            disabled={!hasPrev}
            aria-label="Previous page"
            className="btn-ghost p-1 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ChevronLeft />
          </button>
          <span className="text-sm text-slate-500">
            {page} / {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => p + 1)}
            disabled={!hasNext}
            aria-label="Next page"
            className="btn-ghost p-1 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ChevronRight />
          </button>
        </div>
      )}
    </div>
  );
}
