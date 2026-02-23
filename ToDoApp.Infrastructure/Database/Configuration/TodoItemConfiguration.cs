using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using ToDoApp.Domain.Security;
using ToDoApp.Domain.ToDos;

namespace ToDoApp.Infrastructure.Database.Configuration
{
    public sealed class TodoItemConfiguration : IEntityTypeConfiguration<ToDoItem>
    {
        public void Configure(EntityTypeBuilder<ToDoItem> builder)
        {
            builder.ToTable("TodoItems", "general");
            builder.HasKey(t => t.Id);
            builder.Property(t => t.Title).IsRequired().HasMaxLength(200);
            builder.HasOne<ApplicationUser>().WithMany().HasForeignKey(t => t.UserId);

            builder.HasQueryFilter(t => t.DeletedAt == null);

            // Covering index for the list query: filters on UserId + DeletedAt + IsCompleted, sorts by CreatedAt
            builder.HasIndex(t => new { t.UserId, t.DeletedAt, t.IsCompleted, t.CreatedAt })
                .HasDatabaseName("IX_TodoItems_UserId_DeletedAt_IsCompleted_CreatedAt");
        }
    }
}
