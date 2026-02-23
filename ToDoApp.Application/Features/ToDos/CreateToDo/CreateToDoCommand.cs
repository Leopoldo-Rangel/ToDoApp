namespace ToDoApp.Application.Features.ToDos.CreateToDo
{
    public record CreateToDoCommand(
        string Title,
        DateOnly? DueDate = null);
}
