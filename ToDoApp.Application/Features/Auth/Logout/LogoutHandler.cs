using Ardalis.Result;
using Microsoft.AspNetCore.Identity;
using ToDoApp.Domain.Security;

namespace ToDoApp.Application.Features.Auth.Logout
{
    public class LogoutHandler(SignInManager<ApplicationUser> signInManager)
    {
        public async Task<Result> HandleAsync(CancellationToken ct = default)
        {
            await signInManager.SignOutAsync();
            return Result.Success();
        }
    }
}
