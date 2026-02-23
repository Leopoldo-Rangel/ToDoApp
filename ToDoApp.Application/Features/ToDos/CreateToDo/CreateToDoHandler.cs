using Ardalis.Result;
using ToDoApp.Application.Abstractions;
using ToDoApp.Domain.ToDos;

namespace ToDoApp.Application.Features.ToDos.CreateToDo
{
    public class CreateToDoHandler(IApplicationDbContext db, IUserContext userContext, TimeProvider timeProvider)
    {
        public async Task<Result<ToDoDto>> HandleAsync(CreateToDoCommand command, CancellationToken ct = default)
        {
            var item = ToDoItem.Create(userContext.UserId, command.Title, timeProvider.GetUtcNow().UtcDateTime, command.DueDate);

            db.TodoItems.Add(item);
            await db.SaveChangesAsync(ct);

            return Result<ToDoDto>.Created(item.ToDto());
        }
    }
}
