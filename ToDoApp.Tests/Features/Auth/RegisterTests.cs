using Ardalis.Result;
using FluentAssertions;
using Microsoft.AspNetCore.Identity;
using NSubstitute;
using ToDoApp.Application.Features.Auth.Register;
using ToDoApp.Domain.Security;
using ToDoApp.Tests.Helpers;

namespace ToDoApp.Tests.Features.Auth
{
    public class RegisterTests
    {
        [Fact]
        public async Task Validator_ValidCommand_Passes()
        {
            var result = await new RegisterValidator().ValidateAsync(
                new RegisterCommand("user@example.com", "Password1!", "Password1!", "John", null, "Doe"), TestContext.Current.CancellationToken);
            result.IsValid.Should().BeTrue();
        }

        [Theory]
        [InlineData("", "Password1!", "Password1!", "John", "Doe")]
        [InlineData("not-an-email", "Password1!", "Password1!", "John", "Doe")]
        [InlineData("user@example.com", "short", "short", "John", "Doe")]
        [InlineData("user@example.com", "alllowercase1!", "alllowercase1!", "John", "Doe")]
        [InlineData("user@example.com", "NoDigitHere!", "NoDigitHere!", "John", "Doe")]
        [InlineData("user@example.com", "NoSpecial1", "NoSpecial1", "John", "Doe")]
        [InlineData("user@example.com", "Password1!", "DifferentPass1!", "John", "Doe")]
        [InlineData("user@example.com", "Password1!", "Password1!", "", "Doe")]
        [InlineData("user@example.com", "Password1!", "Password1!", "John", "")]
        public async Task Validator_InvalidCommand_Fails(
            string email, string password, string confirm, string firstName, string lastName)
        {
            var result = await new RegisterValidator().ValidateAsync(
                new RegisterCommand(email, password, confirm, firstName, null, lastName), TestContext.Current.CancellationToken);
            result.IsValid.Should().BeFalse();
        }

        [Fact]
        public async Task Validator_MiddleNameTooLong_Fails()
        {
            var result = await new RegisterValidator().ValidateAsync(
                new RegisterCommand("user@example.com", "Password1!", "Password1!", "John", new string('x', 51), "Doe"), TestContext.Current.CancellationToken);
            result.IsValid.Should().BeFalse();
        }

        [Fact]
        public async Task Handler_Success_ReturnsOk()
        {
            var userManager = AuthMocks.CreateUserManager();
            userManager.CreateAsync(Arg.Any<ApplicationUser>(), Arg.Any<string>())
                .Returns(IdentityResult.Success);

            var result = await new RegisterHandler(userManager)
                .HandleAsync(new RegisterCommand("test@example.com", "pass123", "pass123", "John", null, "Doe"), TestContext.Current.CancellationToken);

            result.IsSuccess.Should().BeTrue();
        }

        [Fact]
        public async Task Handler_DuplicateEmail_ReturnsInvalid()
        {
            var userManager = AuthMocks.CreateUserManager();
            userManager.CreateAsync(Arg.Any<ApplicationUser>(), Arg.Any<string>())
                .Returns(IdentityResult.Failed(new IdentityError
                {
                    Code = "DuplicateEmail",
                    Description = "Email already taken."
                }));

            var result = await new RegisterHandler(userManager)
                .HandleAsync(new RegisterCommand("dupe@example.com", "pass123", "pass123", "Jane", null, "Doe"), TestContext.Current.CancellationToken);

            result.IsSuccess.Should().BeFalse();
            result.Status.Should().Be(ResultStatus.Invalid);
            result.ValidationErrors.Should().ContainSingle(e => e.Identifier == "Registration");
        }
    }
}
