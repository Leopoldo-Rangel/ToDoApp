using Ardalis.Result;
using FluentAssertions;
using Microsoft.Extensions.Time.Testing;
using ToDoApp.Application.Features.ToDos.DeleteToDo;
using ToDoApp.Domain.ToDos;
using ToDoApp.Tests.Helpers;

namespace ToDoApp.Tests.Features.ToDos
{
    public class DeleteToDoTests
    {
        [Fact]
        public async Task Handler_SoftDeletes_Item()
        {
            using var db = DbContextFactory.Create();
            var item = ToDoItem.Create(1, "Task", TestTime.Now);
            db.TodoItems.Add(item);
            await db.SaveChangesAsync(TestContext.Current.CancellationToken);

            var result = await new DeleteToDoHandler(db, MockUserContext.Create(), new FakeTimeProvider())
                .HandleAsync(item.Id, TestContext.Current.CancellationToken);

            result.IsSuccess.Should().BeTrue();
            var deleted = await db.TodoItems.FindAsync([item.Id], TestContext.Current.CancellationToken);
            deleted!.DeletedAt.Should().NotBeNull();
        }

        [Fact]
        public async Task Handler_AlreadyDeleted_ReturnsNotFound()
        {
            using var db = DbContextFactory.Create();
            var fakeTime = new FakeTimeProvider();
            var item = ToDoItem.Create(1, "Task", fakeTime.GetUtcNow().UtcDateTime);
            item.DeletedAt = fakeTime.GetUtcNow().UtcDateTime;
            db.TodoItems.Add(item);
            await db.SaveChangesAsync(TestContext.Current.CancellationToken);

            var result = await new DeleteToDoHandler(db, MockUserContext.Create(), fakeTime)
                .HandleAsync(item.Id, TestContext.Current.CancellationToken);

            result.Status.Should().Be(ResultStatus.NotFound);
        }

        [Fact]
        public async Task Handler_WrongUser_ReturnsNotFound()
        {
            using var db = DbContextFactory.Create();
            var item = ToDoItem.Create(1, "Task", TestTime.Now);
            db.TodoItems.Add(item);
            await db.SaveChangesAsync(TestContext.Current.CancellationToken);

            var result = await new DeleteToDoHandler(db, MockUserContext.Create(2), new FakeTimeProvider())
                .HandleAsync(item.Id, TestContext.Current.CancellationToken);

            result.Status.Should().Be(ResultStatus.NotFound);
        }
    }
}
