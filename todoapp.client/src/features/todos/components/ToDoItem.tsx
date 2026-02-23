import { useState } from 'react';
import dayjs from 'dayjs';

import type { ToDo } from '../api/todosApi';

interface Props {
  todo: ToDo;
  onDelete: (id: string) => void;
  onToggle: (todo: ToDo) => void;
  onEdit: (todo: ToDo) => void;
}

type DueDateStatus = 'overdue' | 'today' | 'soon' | 'upcoming' | null;

function getDueDateStatus(todo: ToDo): DueDateStatus {
  if (!todo.dueDate || todo.isCompleted) return null;

  const today = dayjs().startOf('day');
  const due = dayjs(todo.dueDate); // "YYYY-MM-DD" — no time, no timezone ambiguity
  const diffDays = due.diff(today, 'day');

  if (diffDays < 0) return 'overdue';
  if (diffDays === 0) return 'today';
  if (diffDays <= 3) return 'soon';
  return 'upcoming';
}

const dueDateStyles: Record<Exclude<DueDateStatus, null>, string> = {
  overdue: 'text-red-600 font-medium',
  today: 'text-amber-600 font-medium',
  soon: 'text-yellow-600',
  upcoming: 'text-slate-400',
};

const dueDateLabels: Record<Exclude<DueDateStatus, null>, string> = {
  overdue: 'Overdue',
  today: 'Due today',
  soon: 'Due soon',
  upcoming: 'Due',
};

export function ToDoItem({ todo, onDelete, onToggle, onEdit }: Props) {
  const [confirming, setConfirming] = useState(false);
  const status = getDueDateStatus(todo);

  return (
    <li className="card flex items-start gap-3 px-4 py-3">
      <input
        type="checkbox"
        checked={todo.isCompleted}
        onChange={() => onToggle(todo)}
        className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-slate-800 cursor-pointer"
        data-testid="toggle-checkbox"
      />
      <div className="flex-1 min-w-0">
        <p
          className={`text-sm font-medium text-slate-800 ${todo.isCompleted ? 'line-through text-slate-400' : ''}`}
          data-testid="todo-title"
        >
          {todo.title}
        </p>
        {todo.dueDate && !todo.isCompleted && (
          <p
            className={`text-xs mt-1 ${status ? dueDateStyles[status] : 'text-slate-400'}`}
            data-testid="due-date-badge"
          >
            {status ? dueDateLabels[status] : 'Due'} {dayjs(todo.dueDate).format('MMM D, YYYY')}
          </p>
        )}
      </div>
      <div className="flex gap-3 shrink-0 items-center">
        {confirming ? (
          <>
            <span className="text-xs text-slate-500">Delete?</span>
            <button
              onClick={() => onDelete(todo.id)}
              className="btn-danger"
              data-testid="confirm-delete-btn"
            >
              Yes
            </button>
            <button
              onClick={() => setConfirming(false)}
              className="btn-ghost text-xs"
              data-testid="cancel-delete-btn"
            >
              No
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => onEdit(todo)}
              className="btn-ghost text-xs"
              data-testid="edit-btn"
            >
              Edit
            </button>
            <button
              onClick={() => setConfirming(true)}
              className="btn-danger"
              data-testid="delete-btn"
            >
              Delete
            </button>
          </>
        )}
      </div>
    </li>
  );
}
