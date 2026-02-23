using FluentAssertions;
using ToDoApp.Application.Features.ToDos.ListToDos;
using ToDoApp.Domain.ToDos;
using ToDoApp.Tests.Helpers;

namespace ToDoApp.Tests.Features.ToDos
{
    public class ListToDosTests
    {
        [Theory]
        [InlineData(1, 1)]
        [InlineData(1, 100)]
        [InlineData(5, 10)]
        public async Task Validator_ValidQuery_Passes(int page, int pageSize)
        {
            var result = await new ListToDosValidator().ValidateAsync(new ListToDosQuery(page, pageSize), TestContext.Current.CancellationToken);
            result.IsValid.Should().BeTrue();
        }

        [Theory]
        [InlineData(0, 10)]
        [InlineData(1, 0)]
        [InlineData(1, 101)]
        public async Task Validator_InvalidQuery_Fails(int page, int pageSize)
        {
            var result = await new ListToDosValidator().ValidateAsync(new ListToDosQuery(page, pageSize), TestContext.Current.CancellationToken);
            result.IsValid.Should().BeFalse();
        }

        [Fact]
        public async Task Handler_OnlyReturnsOwnersTasks()
        {
            using var db = DbContextFactory.Create();
            db.TodoItems.AddRange(
                ToDoItem.Create(1, "Mine", TestTime.Now),
                ToDoItem.Create(2, "Not mine", TestTime.Now));
            await db.SaveChangesAsync(TestContext.Current.CancellationToken);

            var result = await new ListToDosHandler(db, MockUserContext.Create(1)).HandleAsync(new ListToDosQuery(), TestContext.Current.CancellationToken);

            result.Value.Items.Should().HaveCount(1);
            result.Value.Items[0].Title.Should().Be("Mine");
        }

        [Fact]
        public async Task Handler_ExcludesSoftDeleted()
        {
            using var db = DbContextFactory.Create();
            var deleted = ToDoItem.Create(1, "Deleted", TestTime.Now);
            deleted.DeletedAt = TestTime.Now;
            db.TodoItems.AddRange(ToDoItem.Create(1, "Active", TestTime.Now), deleted);
            await db.SaveChangesAsync(TestContext.Current.CancellationToken);

            var result = await new ListToDosHandler(db, MockUserContext.Create()).HandleAsync(new ListToDosQuery(), TestContext.Current.CancellationToken);

            result.Value.Items.Should().HaveCount(1);
            result.Value.Items[0].Title.Should().Be("Active");
        }

        [Fact]
        public async Task Handler_PaginationWorks()
        {
            using var db = DbContextFactory.Create();
            for (int i = 1; i <= 5; i++)
                db.TodoItems.Add(ToDoItem.Create(1, $"Task {i}", TestTime.Now));
            await db.SaveChangesAsync(TestContext.Current.CancellationToken);

            var result = await new ListToDosHandler(db, MockUserContext.Create()).HandleAsync(new ListToDosQuery(Page: 1, PageSize: 3), TestContext.Current.CancellationToken);

            result.Value.Items.Should().HaveCount(3);
            result.Value.TotalCount.Should().Be(5);
        }

        [Fact]
        public async Task Handler_FilterByCompleted()
        {
            using var db = DbContextFactory.Create();
            var done = ToDoItem.Create(1, "Done", TestTime.Now);
            done.IsCompleted = true;
            db.TodoItems.AddRange(ToDoItem.Create(1, "Pending", TestTime.Now), done);
            await db.SaveChangesAsync(TestContext.Current.CancellationToken);

            var result = await new ListToDosHandler(db, MockUserContext.Create()).HandleAsync(new ListToDosQuery(IsCompleted: true), TestContext.Current.CancellationToken);

            result.Value.Items.Should().HaveCount(1);
            result.Value.Items[0].Title.Should().Be("Done");
        }
    }
}
