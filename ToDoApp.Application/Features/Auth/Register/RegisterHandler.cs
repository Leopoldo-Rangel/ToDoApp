using Ardalis.Result;
using Microsoft.AspNetCore.Identity;
using ToDoApp.Domain.Security;

namespace ToDoApp.Application.Features.Auth.Register
{
    public class RegisterHandler(UserManager<ApplicationUser> userManager)
    {
        public async Task<Result> HandleAsync(RegisterCommand command, CancellationToken ct = default)
        {
            var user = new ApplicationUser
            {
                UserName = command.Email,
                Email = command.Email,
                FirstName = command.FirstName,
                MiddleName = command.MiddleName,
                LastName = command.LastName,
            };
            var result = await userManager.CreateAsync(user, command.Password);
            if (!result.Succeeded)
            {
                // Return a generic message to prevent account enumeration
                return Result.Invalid(new ValidationError(
                    "Registration", "Unable to create account. Please check your details and try again.", "Registration", ValidationSeverity.Error));
            }
            return Result.Success();
        }
    }
}
