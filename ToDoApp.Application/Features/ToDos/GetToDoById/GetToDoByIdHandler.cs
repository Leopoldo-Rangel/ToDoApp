using Ardalis.Result;
using Microsoft.EntityFrameworkCore;
using ToDoApp.Application.Abstractions;

namespace ToDoApp.Application.Features.ToDos.GetToDoById
{
    public class GetToDoByIdHandler(IApplicationDbContext db, IUserContext userContext)
    {
        public async Task<Result<ToDoDto>> HandleAsync(Guid id, CancellationToken ct = default)
        {
            var item = await db.TodoItems
                .Where(t => t.UserId == userContext.UserId && t.Id == id)
                .Select(t => new ToDoDto(t.Id, t.Title, t.DueDate,
                    t.IsCompleted, t.CreatedAt, t.UpdatedAt, t.CompletedAt))
                .FirstOrDefaultAsync(ct);

            if (item is null) return Result<ToDoDto>.NotFound();
            return Result<ToDoDto>.Success(item);
        }
    }
}
