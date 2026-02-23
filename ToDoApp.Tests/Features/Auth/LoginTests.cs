using Ardalis.Result;
using FluentAssertions;
using Microsoft.AspNetCore.Identity;
using NSubstitute;
using ToDoApp.Application.Features.Auth.Login;
using ToDoApp.Domain.Security;
using ToDoApp.Tests.Helpers;

namespace ToDoApp.Tests.Features.Auth
{
    public class LoginTests
    {
        [Fact]
        public async Task Handler_CorrectCredentials_ReturnsSuccess()
        {
            var signInManager = AuthMocks.CreateSignInManager();
            signInManager.PasswordSignInAsync(Arg.Any<string>(), Arg.Any<string>(), Arg.Any<bool>(), Arg.Any<bool>())
                .Returns(SignInResult.Success);

            var result = await new LoginHandler(signInManager)
                .HandleAsync(new LoginCommand("user@example.com", "pass123"), TestContext.Current.CancellationToken);

            result.IsSuccess.Should().BeTrue();
        }

        [Fact]
        public async Task Handler_WrongPassword_ReturnsUnauthorized()
        {
            var signInManager = AuthMocks.CreateSignInManager();
            signInManager.PasswordSignInAsync(Arg.Any<string>(), Arg.Any<string>(), Arg.Any<bool>(), Arg.Any<bool>())
                .Returns(SignInResult.Failed);

            var result = await new LoginHandler(signInManager)
                .HandleAsync(new LoginCommand("user@example.com", "wrong"), TestContext.Current.CancellationToken);

            result.Status.Should().Be(ResultStatus.Unauthorized);
        }

        [Fact]
        public async Task Handler_LockedOut_ReturnsUnauthorized()
        {
            var signInManager = AuthMocks.CreateSignInManager();
            signInManager.PasswordSignInAsync(Arg.Any<string>(), Arg.Any<string>(), Arg.Any<bool>(), Arg.Any<bool>())
                .Returns(SignInResult.LockedOut);

            var result = await new LoginHandler(signInManager)
                .HandleAsync(new LoginCommand("user@example.com", "pass123"), TestContext.Current.CancellationToken);

            result.Status.Should().Be(ResultStatus.Unauthorized);
        }
    }
}
