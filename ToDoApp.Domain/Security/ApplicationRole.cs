using Microsoft.AspNetCore.Identity;

namespace ToDoApp.Domain.Security
{
    public class ApplicationRole : IdentityRole<int>
    {
        public ApplicationRole() { }
        public ApplicationRole(string roleName) : base(roleName) { }
    }
}
