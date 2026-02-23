using Ardalis.Result;
using FluentAssertions;
using Microsoft.Extensions.Time.Testing;
using ToDoApp.Application.Features.ToDos.UpdateToDo;
using ToDoApp.Domain.ToDos;
using ToDoApp.Tests.Helpers;

namespace ToDoApp.Tests.Features.ToDos
{
    public class UpdateToDoTests
    {
        [Fact]
        public async Task Validator_ValidCommand_Passes()
        {
            var result = await new UpdateToDoValidator().ValidateAsync(
                new UpdateToDoCommand(Guid.NewGuid(), "Updated title"), TestContext.Current.CancellationToken);
            result.IsValid.Should().BeTrue();
        }

        [Fact]
        public async Task Validator_EmptyTitle_Fails()
        {
            var result = await new UpdateToDoValidator().ValidateAsync(
                new UpdateToDoCommand(Guid.NewGuid(), ""), TestContext.Current.CancellationToken);
            result.IsValid.Should().BeFalse();
        }

        [Fact]
        public async Task Handler_WrongUser_ReturnsNotFound()
        {
            using var db = DbContextFactory.Create();
            var item = ToDoItem.Create(1, "Task", TestTime.Now);
            db.TodoItems.Add(item);
            await db.SaveChangesAsync(TestContext.Current.CancellationToken);

            var result = await new UpdateToDoHandler(db, MockUserContext.Create(2), new FakeTimeProvider())
                .HandleAsync(new UpdateToDoCommand(item.Id, "Updated"), TestContext.Current.CancellationToken);

            result.Status.Should().Be(ResultStatus.NotFound);
        }

        [Fact]
        public async Task Handler_MarksCompleted_SetsCompletedAt()
        {
            using var db = DbContextFactory.Create();
            var item = ToDoItem.Create(1, "Task", TestTime.Now);
            db.TodoItems.Add(item);
            await db.SaveChangesAsync(TestContext.Current.CancellationToken);

            var result = await new UpdateToDoHandler(db, MockUserContext.Create(), new FakeTimeProvider())
                .HandleAsync(new UpdateToDoCommand(item.Id, "Task", IsCompleted: true), TestContext.Current.CancellationToken);

            result.IsSuccess.Should().BeTrue();
            result.Value.IsCompleted.Should().BeTrue();
            result.Value.CompletedAt.Should().NotBeNull();
        }

        [Fact]
        public async Task Handler_Uncomplete_ClearsCompletedAt()
        {
            using var db = DbContextFactory.Create();
            var fakeTime = new FakeTimeProvider();
            var item = ToDoItem.Create(1, "Task", fakeTime.GetUtcNow().UtcDateTime);
            item.IsCompleted = true;
            item.CompletedAt = fakeTime.GetUtcNow().UtcDateTime;
            db.TodoItems.Add(item);
            await db.SaveChangesAsync(TestContext.Current.CancellationToken);

            var result = await new UpdateToDoHandler(db, MockUserContext.Create(), fakeTime)
                .HandleAsync(new UpdateToDoCommand(item.Id, "Task", IsCompleted: false), TestContext.Current.CancellationToken);

            result.IsSuccess.Should().BeTrue();
            result.Value.IsCompleted.Should().BeFalse();
            result.Value.CompletedAt.Should().BeNull();
        }
    }
}
