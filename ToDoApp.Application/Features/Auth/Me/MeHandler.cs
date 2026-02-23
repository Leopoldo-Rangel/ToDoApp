using Ardalis.Result;
using Microsoft.AspNetCore.Identity;
using ToDoApp.Application.Abstractions;
using ToDoApp.Domain.Security;

namespace ToDoApp.Application.Features.Auth.Me
{
    public record MeResponse(int Id, string Email, string UserName, string FirstName, string? MiddleName, string LastName);

    public class MeHandler(UserManager<ApplicationUser> userManager, IUserContext userContext)
    {
        public async Task<Result<MeResponse>> HandleAsync(CancellationToken ct = default)
        {
            var user = await userManager.FindByIdAsync(userContext.UserId.ToString());
            if (user is null) return Result<MeResponse>.NotFound();
            return Result<MeResponse>.Success(new MeResponse(
                user.Id,
                user.Email ?? string.Empty,
                user.UserName ?? string.Empty,
                user.FirstName,
                user.MiddleName,
                user.LastName));
        }
    }
}
