using Microsoft.EntityFrameworkCore;
using ToDoApp.Infrastructure.Database;

namespace ToDoApp.Tests.Helpers
{
    public static class DbContextFactory
    {
        public static ApplicationContext Create(string? dbName = null)
        {
            var options = new DbContextOptionsBuilder<ApplicationContext>()
                .UseInMemoryDatabase(dbName ?? Guid.NewGuid().ToString())
                .Options;
            return new ApplicationContext(options);
        }
    }
}
