using Ardalis.Result;
using Microsoft.AspNetCore.Identity;
using ToDoApp.Domain.Security;

namespace ToDoApp.Application.Features.Auth.Login
{
    public class LoginHandler(SignInManager<ApplicationUser> signInManager)
    {
        public async Task<Result> HandleAsync(LoginCommand command, CancellationToken ct = default)
        {
            var result = await signInManager.PasswordSignInAsync(
                command.Email, command.Password, command.RememberMe, lockoutOnFailure: true);

            if (!result.Succeeded) return Result.Unauthorized();

            return Result.Success();
        }
    }
}
