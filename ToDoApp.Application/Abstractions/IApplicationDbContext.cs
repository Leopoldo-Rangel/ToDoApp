using Microsoft.EntityFrameworkCore;
using ToDoApp.Domain.ToDos;

namespace ToDoApp.Application.Abstractions
{
    public interface IApplicationDbContext
    {
        DbSet<ToDoItem> TodoItems { get; }
        Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
    }
}
