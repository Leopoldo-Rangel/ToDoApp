using NSubstitute;
using ToDoApp.Application.Abstractions;

namespace ToDoApp.Tests.Helpers
{
    public static class MockUserContext
    {
        public static IUserContext Create(int userId = 1)
        {
            var ctx = Substitute.For<IUserContext>();
            ctx.UserId.Returns(userId);
            return ctx;
        }
    }
}
