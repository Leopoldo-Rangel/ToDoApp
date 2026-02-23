using Ardalis.Result;
using FluentAssertions;
using ToDoApp.Application.Features.ToDos.GetToDoById;
using ToDoApp.Domain.ToDos;
using ToDoApp.Tests.Helpers;

namespace ToDoApp.Tests.Features.ToDos
{
    public class GetToDoByIdTests
    {
        [Fact]
        public async Task Handler_ReturnsTask_WhenFound()
        {
            using var db = DbContextFactory.Create();
            var item = ToDoItem.Create(1, "Task", TestTime.Now);
            db.TodoItems.Add(item);
            await db.SaveChangesAsync(TestContext.Current.CancellationToken);

            var result = await new GetToDoByIdHandler(db, MockUserContext.Create()).HandleAsync(item.Id, TestContext.Current.CancellationToken);

            result.IsSuccess.Should().BeTrue();
            result.Value.Id.Should().Be(item.Id);
        }

        [Fact]
        public async Task Handler_WrongUser_ReturnsNotFound()
        {
            using var db = DbContextFactory.Create();
            var item = ToDoItem.Create(1, "Private", TestTime.Now);
            db.TodoItems.Add(item);
            await db.SaveChangesAsync(TestContext.Current.CancellationToken);

            var result = await new GetToDoByIdHandler(db, MockUserContext.Create(2)).HandleAsync(item.Id, TestContext.Current.CancellationToken);

            result.IsSuccess.Should().BeFalse();
            result.Status.Should().Be(ResultStatus.NotFound);
        }
    }
}
