namespace ToDoApp.Application.Features.Auth.Register
{
    public record RegisterCommand(
        string Email,
        string Password,
        string ConfirmPassword,
        string FirstName,
        string? MiddleName,
        string LastName);
}
