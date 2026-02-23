using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using ToDoApp.Application.Abstractions;
using ToDoApp.Domain.Security;
using ToDoApp.Domain.ToDos;

namespace ToDoApp.Infrastructure.Database
{
    public class ApplicationContext(DbContextOptions<ApplicationContext> options) : IdentityDbContext<ApplicationUser, ApplicationRole, int>(options), IApplicationDbContext
    {
        public DbSet<ToDoItem> TodoItems { get; set; } = null!;

        protected override void OnModelCreating(ModelBuilder builder)
        {
            base.OnModelCreating(builder);

            builder.Entity<ApplicationUser>().ToTable("AspNetUsers", "security");
            builder.Entity<ApplicationRole>().ToTable("AspNetRoles", "security");
            builder.Entity<IdentityUserClaim<int>>().ToTable("AspNetUserClaims", "security");
            builder.Entity<IdentityUserRole<int>>().ToTable("AspNetUserRoles", "security");
            builder.Entity<IdentityUserLogin<int>>().ToTable("AspNetUserLogins", "security");
            builder.Entity<IdentityRoleClaim<int>>().ToTable("AspNetRoleClaims", "security");
            builder.Entity<IdentityUserToken<int>>().ToTable("AspNetUserTokens", "security");

            builder.ApplyConfigurationsFromAssembly(typeof(ApplicationContext).Assembly);
        }
    }
}
