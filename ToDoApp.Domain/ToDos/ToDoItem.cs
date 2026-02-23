namespace ToDoApp.Domain.ToDos
{
    public class ToDoItem
    {
        public Guid Id { get; private set; } = Guid.CreateVersion7();
        public int UserId { get; private set; }
        public string Title { get; set; } = string.Empty;
        public DateOnly? DueDate { get; set; }

        public bool IsCompleted { get; set; }
        public DateTime CreatedAt { get; private set; }
        public DateTime UpdatedAt { get; set; }
        public DateTime? CompletedAt { get; set; }
        public DateTime? DeletedAt { get; set; }

        private ToDoItem() { }

        public static ToDoItem Create(int userId, string title, DateTime now, DateOnly? dueDate = null)
        {
            return new ToDoItem
            {
                UserId = userId,
                Title = title,
                DueDate = dueDate,
                CreatedAt = now,
                UpdatedAt = now
            };
        }
    }
}
