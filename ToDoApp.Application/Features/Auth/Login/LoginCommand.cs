namespace ToDoApp.Application.Features.Auth.Login
{
    public record LoginCommand(string Email, string Password, bool RememberMe = false);
}
