import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { Resolver } from 'react-hook-form';

import type { ToDo } from '../api/todosApi';
import {
  createToDoSchema,
  updateToDoSchema,
  type CreateToDoFormValues,
  type UpdateToDoFormValues,
} from '../schemas/todoSchemas';

interface CreateProps {
  mode: 'create';
  onSave: (data: CreateToDoFormValues) => void;
  onCancel: () => void;
}

interface EditProps {
  mode: 'edit';
  initial: ToDo;
  onSave: (data: UpdateToDoFormValues) => void;
  onCancel: () => void;
}

type Props = CreateProps | EditProps;

export function ToDoForm(props: Props) {
  const isEdit = props.mode === 'edit';

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<UpdateToDoFormValues>({
    resolver: (isEdit
      ? zodResolver(updateToDoSchema)
      : zodResolver(createToDoSchema)) as Resolver<UpdateToDoFormValues>,
    defaultValues: isEdit
      ? {
          title: props.initial.title,
          dueDate: props.initial.dueDate ?? null,
          isCompleted: props.initial.isCompleted,
        }
      : { title: '', dueDate: null as string | null, isCompleted: false },
  });

  const onSubmit = handleSubmit((data) => {
    if (isEdit) {
      props.onSave(data as UpdateToDoFormValues);
    } else {
      props.onSave(data as CreateToDoFormValues);
    }
  });

  return (
    <form onSubmit={onSubmit} className="card px-4 py-3 space-y-3">
      <div>
        <input
          {...register('title')}
          placeholder="Title"
          className="input"
          maxLength={200}
          data-testid="title-input"
        />
        {errors.title && <p className="field-error">{errors.title.message}</p>}
      </div>

      <div>
        <label className="block text-xs text-slate-500 mb-1" htmlFor="dueDate">
          Due date (optional)
        </label>
        <input
          {...register('dueDate')}
          id="dueDate"
          type="date"
          className="input w-auto"
          data-testid="dueDate-input"
        />
        {errors.dueDate && <p className="field-error">{errors.dueDate.message}</p>}
      </div>

      {isEdit && (
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input
            {...register('isCompleted')}
            type="checkbox"
            className="accent-slate-800"
            data-testid="completed-checkbox"
          />
          Completed
        </label>
      )}

      <div className="flex gap-2 items-center">
        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary"
          data-testid="submit-btn"
        >
          {isEdit ? 'Update' : 'Add'}
        </button>
        <button
          type="button"
          onClick={props.onCancel}
          className="btn-ghost"
          data-testid="cancel-btn"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
