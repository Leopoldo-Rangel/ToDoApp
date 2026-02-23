using Ardalis.Result;
using Ardalis.Result.AspNetCore;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ToDoApp.Application.Common.Pipeline;
using ToDoApp.Application.Features.Auth.Login;
using ToDoApp.Application.Features.Auth.Logout;
using ToDoApp.Application.Features.Auth.Me;
using ToDoApp.Application.Features.Auth.Register;

namespace ToDoApp.Server.Features.Auth
{
    [ApiController]
    [Route("api/auth")]
    public class AuthController : ControllerBase
    {
        [HttpPost("register")]
        [TranslateResultToActionResult]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status422UnprocessableEntity)]
        public async Task<Result> Register(
            [FromBody] RegisterCommand command,
            [FromServices] RegisterHandler handler,
            [FromServices] RegisterValidator validator)
        {
            return await ValidationPipeline.ExecuteAsync(command, validator,
                () => handler.HandleAsync(command, HttpContext.RequestAborted),
                HttpContext.RequestAborted);
        }

        [HttpPost("login")]
        [TranslateResultToActionResult]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        [ProducesResponseType(StatusCodes.Status422UnprocessableEntity)]
        public async Task<Result> Login(
            [FromBody] LoginCommand command,
            [FromServices] LoginHandler handler,
            [FromServices] LoginValidator validator)
        {
            return await ValidationPipeline.ExecuteAsync(command, validator,
                () => handler.HandleAsync(command, HttpContext.RequestAborted),
                HttpContext.RequestAborted);
        }

        [Authorize]
        [HttpPost("logout")]
        [TranslateResultToActionResult]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        public async Task<Result> Logout([FromServices] LogoutHandler handler)
        {
            return await handler.HandleAsync(HttpContext.RequestAborted);
        }

        [Authorize]
        [HttpGet("me")]
        [TranslateResultToActionResult]
        [ProducesResponseType(typeof(MeResponse), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<Result<MeResponse>> Me([FromServices] MeHandler handler)
        {
            return await handler.HandleAsync(HttpContext.RequestAborted);
        }

        [HttpGet("csrf")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        public IActionResult Csrf([FromServices] IAntiforgery antiforgery)
        {
            var tokens = antiforgery.GetAndStoreTokens(HttpContext);
            return Ok(new { token = tokens.RequestToken });
        }
    }
}
