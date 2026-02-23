namespace ToDoApp.Application.Features.ToDos
{
    public record ToDoDto(
        Guid Id,
        string Title,
        DateOnly? DueDate,
        bool IsCompleted,
        DateTime CreatedAt,
        DateTime UpdatedAt,
        DateTime? CompletedAt);

    public static class ToDoDtoMapper
    {
        public static ToDoDto ToDto(this Domain.ToDos.ToDoItem item) =>
            new(item.Id, item.Title, item.DueDate,
                item.IsCompleted, item.CreatedAt, item.UpdatedAt, item.CompletedAt);
    }
}
