import { screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { TodosPage } from '../../features/todos/pages/TodosPage';
import type { PaginatedResult } from '../../features/todos/api/todosApi';
import { todosApi } from '../../features/todos/api/todosApi';
import { renderWithProviders } from '../utils/renderWithProviders';
import { mockTodo, mockCompletedTodo } from '../utils/fixtures';

// Option B: mock todosApi so useTodos + React Query run for real.
// The real hook resolves through the full query/mutation lifecycle —
// what we bypass is only the HTTP layer.
vi.mock('../../features/todos/api/todosApi', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../features/todos/api/todosApi')>();
  return {
    ...actual,
    todosApi: {
      list: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  };
});

const mockList = vi.mocked(todosApi.list);
const mockCreate = vi.mocked(todosApi.create);
const mockUpdate = vi.mocked(todosApi.update);
const mockDelete = vi.mocked(todosApi.delete);

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makePage(
  items: (typeof mockTodo)[],
  totalCount?: number,
  page = 1,
  pageSize = 10
): PaginatedResult {
  return { items, totalCount: totalCount ?? items.length, page, pageSize };
}

async function renderPage() {
  renderWithProviders(<TodosPage />);
  // Wait for the loading state to resolve and the list to appear.
  await waitFor(() => expect(screen.queryByText('Loading...')).not.toBeInTheDocument());
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('TodosPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Default: single page with two todos.
    mockList.mockResolvedValue(makePage([mockTodo, mockCompletedTodo]));
    mockCreate.mockResolvedValue({ data: mockTodo.id } as never);
    mockUpdate.mockResolvedValue({ data: undefined } as never);
    mockDelete.mockResolvedValue({ data: undefined } as never);
  });

  // -------------------------------------------------------------------------
  // Loading state
  // -------------------------------------------------------------------------

  it('shows loading spinner while query is pending', () => {
    // Never resolves during this test — spinner stays visible.
    mockList.mockReturnValue(new Promise(() => {}));
    renderWithProviders(<TodosPage />);
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  // -------------------------------------------------------------------------
  // List rendering
  // -------------------------------------------------------------------------

  it('renders all todos returned by the API', async () => {
    await renderPage();
    const titles = screen.getAllByTestId('todo-title');
    expect(titles).toHaveLength(2);
    expect(titles[0]).toHaveTextContent(mockTodo.title);
    expect(titles[1]).toHaveTextContent(mockCompletedTodo.title);
  });

  it('shows the total count in the heading', async () => {
    mockList.mockResolvedValue(makePage([mockTodo], 42));
    await renderPage();
    expect(screen.getByText('(42)')).toBeInTheDocument();
  });

  it('shows empty-state message when there are no todos', async () => {
    mockList.mockResolvedValue(makePage([]));
    await renderPage();
    expect(screen.getByText(/no todos yet/i)).toBeInTheDocument();
  });

  it('calls todosApi.list with page=1 and PAGE_SIZE=10 on initial render', async () => {
    await renderPage();
    expect(mockList).toHaveBeenCalledWith(1, 10);
  });

  // -------------------------------------------------------------------------
  // Add flow
  // -------------------------------------------------------------------------

  it('shows "+ New ToDo" button and no form initially', async () => {
    await renderPage();
    expect(screen.getByText(/\+ New ToDo/i)).toBeInTheDocument();
    expect(screen.queryByTestId('title-input')).not.toBeInTheDocument();
  });

  it('clicking "+ New ToDo" reveals the create form', async () => {
    const user = userEvent.setup();
    await renderPage();
    await user.click(screen.getByText(/\+ New ToDo/i));
    expect(screen.getByTestId('title-input')).toBeInTheDocument();
    expect(screen.getByTestId('submit-btn')).toHaveTextContent('Add');
  });

  it('disables "+ New ToDo" button while the form is open', async () => {
    const user = userEvent.setup();
    await renderPage();
    await user.click(screen.getByText(/\+ New ToDo/i));
    expect(screen.getByText(/\+ New ToDo/i)).toBeDisabled();
  });

  it('hides the create form when Cancel is clicked', async () => {
    const user = userEvent.setup();
    await renderPage();
    await user.click(screen.getByText(/\+ New ToDo/i));
    await user.click(screen.getByTestId('cancel-btn'));
    expect(screen.queryByTestId('title-input')).not.toBeInTheDocument();
  });

  it('calls todosApi.create and closes form on successful save', async () => {
    const user = userEvent.setup();
    await renderPage();
    await user.click(screen.getByText(/\+ New ToDo/i));
    await user.type(screen.getByTestId('title-input'), 'New task');
    await user.click(screen.getByTestId('submit-btn'));
    await waitFor(() => expect(mockCreate).toHaveBeenCalledOnce());
    await waitFor(() => expect(screen.queryByTestId('title-input')).not.toBeInTheDocument());
  });

  // -------------------------------------------------------------------------
  // Edit flow
  // -------------------------------------------------------------------------

  it('clicking Edit replaces the item with the edit form pre-filled', async () => {
    // Use a single-item list so there is exactly one edit-btn.
    mockList.mockResolvedValue(makePage([mockTodo]));
    await renderPage();
    fireEvent.click(screen.getByTestId('edit-btn'));
    expect(screen.getByTestId('title-input')).toHaveValue(mockTodo.title);
    expect(screen.getByTestId('submit-btn')).toHaveTextContent('Update');
  });

  it('opening Edit hides the "+ New ToDo" form if it was open', async () => {
    mockList.mockResolvedValue(makePage([mockTodo]));
    const user = userEvent.setup();
    await renderPage();
    await user.click(screen.getByText(/\+ New ToDo/i));
    expect(screen.getByTestId('submit-btn')).toHaveTextContent('Add');
    // Clicking Edit on the item should close the add form.
    fireEvent.click(screen.getByTestId('edit-btn'));
    expect(screen.getByTestId('submit-btn')).toHaveTextContent('Update');
    // Only one form should be visible.
    expect(screen.getAllByTestId('submit-btn')).toHaveLength(1);
  });

  it('cancelling edit restores the item row', async () => {
    mockList.mockResolvedValue(makePage([mockTodo]));
    await renderPage();
    fireEvent.click(screen.getByTestId('edit-btn'));
    fireEvent.click(screen.getByTestId('cancel-btn'));
    expect(screen.queryByTestId('title-input')).not.toBeInTheDocument();
    expect(screen.getByTestId('todo-title')).toBeInTheDocument();
  });

  it('calls todosApi.update and closes form on successful save', async () => {
    mockList.mockResolvedValue(makePage([mockTodo]));
    const user = userEvent.setup();
    await renderPage();
    fireEvent.click(screen.getByTestId('edit-btn'));
    await user.clear(screen.getByTestId('title-input'));
    await user.type(screen.getByTestId('title-input'), 'Renamed');
    await user.click(screen.getByTestId('submit-btn'));
    await waitFor(() => expect(mockUpdate).toHaveBeenCalledOnce());
    await waitFor(() => expect(screen.queryByTestId('title-input')).not.toBeInTheDocument());
  });

  // -------------------------------------------------------------------------
  // Toggle / delete
  // -------------------------------------------------------------------------

  it('calls todosApi.update (toggle) when checkbox is clicked', async () => {
    mockList.mockResolvedValue(makePage([mockTodo]));
    await renderPage();
    fireEvent.click(screen.getByTestId('toggle-checkbox'));
    await waitFor(() => expect(mockUpdate).toHaveBeenCalledOnce());
    expect(mockUpdate).toHaveBeenCalledWith(
      mockTodo.id,
      expect.objectContaining({ isCompleted: true })
    );
  });

  it('calls todosApi.delete when delete is confirmed', async () => {
    mockList.mockResolvedValue(makePage([mockTodo]));
    await renderPage();
    fireEvent.click(screen.getByTestId('delete-btn'));
    fireEvent.click(screen.getByTestId('confirm-delete-btn'));
    await waitFor(() => expect(mockDelete).toHaveBeenCalledWith(mockTodo.id));
  });

  // -------------------------------------------------------------------------
  // Pagination
  // -------------------------------------------------------------------------

  it('hides pagination controls when there is only one page', async () => {
    // 2 items, PAGE_SIZE=10 → only one page.
    await renderPage();
    expect(screen.queryByLabelText('Next page')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Previous page')).not.toBeInTheDocument();
  });

  it('shows pagination controls and correct label when multiple pages exist', async () => {
    // 25 items, PAGE_SIZE=10 → 3 pages.
    mockList.mockResolvedValue(makePage([mockTodo], 25));
    await renderPage();
    expect(screen.getByLabelText('Previous page')).toBeInTheDocument();
    expect(screen.getByLabelText('Next page')).toBeInTheDocument();
    expect(screen.getByText('1 / 3')).toBeInTheDocument();
  });

  it('previous page button is disabled on page 1', async () => {
    mockList.mockResolvedValue(makePage([mockTodo], 25));
    await renderPage();
    expect(screen.getByLabelText('Previous page')).toBeDisabled();
    expect(screen.getByLabelText('Next page')).not.toBeDisabled();
  });

  it('clicking Next page calls todosApi.list with page=2', async () => {
    mockList.mockResolvedValue(makePage([mockTodo], 25));
    await renderPage();
    fireEvent.click(screen.getByLabelText('Next page'));
    await waitFor(() => expect(mockList).toHaveBeenCalledWith(2, 10));
    await waitFor(() => expect(screen.getByText('2 / 3')).toBeInTheDocument());
  });

  it('next page button is disabled on the last page', async () => {
    // Simulate being on page 3 of 3 by navigating forward twice.
    mockList.mockResolvedValue(makePage([mockTodo], 25));
    await renderPage();
    fireEvent.click(screen.getByLabelText('Next page'));
    await waitFor(() => expect(screen.getByText('2 / 3')).toBeInTheDocument());
    fireEvent.click(screen.getByLabelText('Next page'));
    await waitFor(() => expect(screen.getByText('3 / 3')).toBeInTheDocument());
    expect(screen.getByLabelText('Next page')).toBeDisabled();
    expect(screen.getByLabelText('Previous page')).not.toBeDisabled();
  });
});
