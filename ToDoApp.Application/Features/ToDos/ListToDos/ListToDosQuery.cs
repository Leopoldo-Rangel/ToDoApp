namespace ToDoApp.Application.Features.ToDos.ListToDos
{
    public record ListToDosQuery(int Page = 1, int PageSize = 10, bool? IsCompleted = null);
}
