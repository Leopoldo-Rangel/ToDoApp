using Microsoft.Extensions.Time.Testing;

namespace ToDoApp.Tests.Helpers
{
    public static class TestTime
    {
        public static readonly DateTime Now = new FakeTimeProvider().GetUtcNow().UtcDateTime;
    }
}
