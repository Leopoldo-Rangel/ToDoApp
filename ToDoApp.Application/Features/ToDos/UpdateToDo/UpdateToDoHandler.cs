using Ardalis.Result;
using Microsoft.EntityFrameworkCore;
using ToDoApp.Application.Abstractions;

namespace ToDoApp.Application.Features.ToDos.UpdateToDo
{
    public class UpdateToDoHandler(IApplicationDbContext db, IUserContext userContext, TimeProvider timeProvider)
    {
        public async Task<Result<ToDoDto>> HandleAsync(UpdateToDoCommand command, CancellationToken ct = default)
        {
            var item = await db.TodoItems
                .FirstOrDefaultAsync(t => t.UserId == userContext.UserId && t.Id == command.Id, ct);

            if (item is null) return Result<ToDoDto>.NotFound();

            item.Title = command.Title;
            item.DueDate = command.DueDate;
            item.UpdatedAt = timeProvider.GetUtcNow().UtcDateTime;

            if (command.IsCompleted && !item.IsCompleted)
            {
                item.IsCompleted = true;
                item.CompletedAt = timeProvider.GetUtcNow().UtcDateTime;
            }
            else if (!command.IsCompleted && item.IsCompleted)
            {
                item.IsCompleted = false;
                item.CompletedAt = null;
            }

            await db.SaveChangesAsync(ct);
            return Result<ToDoDto>.Success(item.ToDto());
        }
    }
}
