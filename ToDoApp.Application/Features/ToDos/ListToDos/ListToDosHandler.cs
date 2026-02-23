using Ardalis.Result;
using Microsoft.EntityFrameworkCore;
using ToDoApp.Application.Abstractions;
using ToDoApp.Application.Common;

namespace ToDoApp.Application.Features.ToDos.ListToDos
{
    public class ListToDosHandler(IApplicationDbContext db, IUserContext userContext)
    {
        public async Task<Result<PaginatedResult<ToDoDto>>> HandleAsync(ListToDosQuery query, CancellationToken ct = default)
        {
            var q = db.TodoItems
                .Where(t => t.UserId == userContext.UserId);

            if (query.IsCompleted.HasValue)
                q = q.Where(t => t.IsCompleted == query.IsCompleted.Value);

            var total = await q.CountAsync(ct);
            var items = await q
                .OrderByDescending(t => t.CreatedAt)
                .Skip((query.Page - 1) * query.PageSize)
                .Take(query.PageSize)
                .Select(t => new ToDoDto(t.Id, t.Title, t.DueDate,
                    t.IsCompleted, t.CreatedAt, t.UpdatedAt, t.CompletedAt))
                .ToListAsync(ct);

            return Result<PaginatedResult<ToDoDto>>.Success(
                new PaginatedResult<ToDoDto>(items, total, query.Page, query.PageSize));
        }
    }
}
