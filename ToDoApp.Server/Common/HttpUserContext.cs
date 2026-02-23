using System.Security.Claims;
using ToDoApp.Application.Abstractions;

namespace ToDoApp.Server.Common;

public sealed class HttpUserContext(IHttpContextAccessor httpContextAccessor) : IUserContext
{
    public int UserId
    {
        get
        {
            var value = httpContextAccessor.HttpContext!.User.FindFirstValue(ClaimTypes.NameIdentifier)
                ?? throw new InvalidOperationException("User ID claim not found.");
            return int.Parse(value);
        }
    }
}
