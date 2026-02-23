using FluentAssertions;
using Microsoft.Extensions.Time.Testing;
using ToDoApp.Application.Features.ToDos.CreateToDo;
using ToDoApp.Tests.Helpers;

namespace ToDoApp.Tests.Features.ToDos
{
    public class CreateToDoTests
    {
        [Fact]
        public async Task Validator_ValidCommand_Passes()
        {
            var result = await new CreateToDoValidator().ValidateAsync(new CreateToDoCommand("Buy milk"), TestContext.Current.CancellationToken);
            result.IsValid.Should().BeTrue();
        }

        [Fact]
        public async Task Validator_EmptyTitle_Fails()
        {
            var result = await new CreateToDoValidator().ValidateAsync(new CreateToDoCommand(""), TestContext.Current.CancellationToken);
            result.IsValid.Should().BeFalse();
            result.Errors.Should().Contain(e => e.PropertyName == "Title");
        }

        [Fact]
        public async Task Validator_TitleTooLong_Fails()
        {
            var result = await new CreateToDoValidator().ValidateAsync(new CreateToDoCommand(new string('x', 201)), TestContext.Current.CancellationToken);
            result.IsValid.Should().BeFalse();
        }

        [Fact]
        public async Task Handler_ValidCommand_CreatesItemAndReturnsDto()
        {
            using var db = DbContextFactory.Create();
            var handler = new CreateToDoHandler(db, MockUserContext.Create(), new FakeTimeProvider());

            var result = await handler.HandleAsync(new CreateToDoCommand("Buy milk"), TestContext.Current.CancellationToken);

            result.IsSuccess.Should().BeTrue();
            var item = await db.TodoItems.FindAsync([result.Value.Id], TestContext.Current.CancellationToken);
            item.Should().NotBeNull();
            item!.Title.Should().Be("Buy milk");
            item.UserId.Should().Be(1);
            item.IsCompleted.Should().BeFalse();
            item.DeletedAt.Should().BeNull();
        }

        [Fact]
        public async Task Handler_SetsCreatedAtAndUpdatedAt()
        {
            using var db = DbContextFactory.Create();
            var fakeTime = new FakeTimeProvider();
            var before = fakeTime.GetUtcNow().UtcDateTime.AddSeconds(-1);

            var result = await new CreateToDoHandler(db, MockUserContext.Create(), fakeTime)
                .HandleAsync(new CreateToDoCommand("Task"), TestContext.Current.CancellationToken);

            var item = await db.TodoItems.FindAsync([result.Value.Id], TestContext.Current.CancellationToken);
            item!.CreatedAt.Should().BeAfter(before);
            item.UpdatedAt.Should().BeAfter(before);
        }
    }
}
