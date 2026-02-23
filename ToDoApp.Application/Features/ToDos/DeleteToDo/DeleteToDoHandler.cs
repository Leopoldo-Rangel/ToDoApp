using Ardalis.Result;
using Microsoft.EntityFrameworkCore;
using ToDoApp.Application.Abstractions;

namespace ToDoApp.Application.Features.ToDos.DeleteToDo
{
    public class DeleteToDoHandler(IApplicationDbContext db, IUserContext userContext, TimeProvider timeProvider)
    {
        public async Task<Result> HandleAsync(Guid id, CancellationToken ct = default)
        {
            var item = await db.TodoItems
                .FirstOrDefaultAsync(t => t.UserId == userContext.UserId && t.Id == id, ct);

            if (item is null) return Result.NotFound();

            item.DeletedAt = timeProvider.GetUtcNow().UtcDateTime;
            await db.SaveChangesAsync(ct);
            return Result.Success();
        }
    }
}
