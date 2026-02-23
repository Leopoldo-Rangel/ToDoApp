namespace ToDoApp.Application.Features.ToDos.UpdateToDo
{
    public record UpdateToDoCommand(
        Guid Id,
        string Title,
        DateOnly? DueDate = null,
        bool IsCompleted = false);

    public record UpdateToDoBody(
        string Title,
        DateOnly? DueDate = null,
        bool IsCompleted = false);
}
