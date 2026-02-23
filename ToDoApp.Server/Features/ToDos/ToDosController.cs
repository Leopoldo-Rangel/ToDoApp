using Ardalis.Result;
using Ardalis.Result.AspNetCore;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ToDoApp.Application.Common;
using ToDoApp.Application.Common.Pipeline;
using ToDoApp.Application.Features.ToDos;
using ToDoApp.Application.Features.ToDos.CreateToDo;
using ToDoApp.Application.Features.ToDos.DeleteToDo;
using ToDoApp.Application.Features.ToDos.GetToDoById;
using ToDoApp.Application.Features.ToDos.ListToDos;
using ToDoApp.Application.Features.ToDos.UpdateToDo;

namespace ToDoApp.Server.Features.ToDos
{
    [Authorize]
    [ApiController]
    [Route("api/todos")]
    public class ToDosController : ControllerBase
    {
        [HttpPost]
        [TranslateResultToActionResult]
        [ProducesResponseType(typeof(ToDoDto), StatusCodes.Status201Created)]
        [ProducesResponseType(StatusCodes.Status422UnprocessableEntity)]
        public async Task<Result<ToDoDto>> Create(
            [FromBody] CreateToDoCommand command,
            [FromServices] CreateToDoHandler handler,
            [FromServices] CreateToDoValidator validator)
        {
            return await ValidationPipeline.ExecuteAsync(command, validator,
                () => handler.HandleAsync(command, HttpContext.RequestAborted),
                HttpContext.RequestAborted);
        }

        [HttpGet]
        [TranslateResultToActionResult]
        [ProducesResponseType(typeof(PaginatedResult<ToDoDto>), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status422UnprocessableEntity)]
        public async Task<Result<PaginatedResult<ToDoDto>>> List(
            [FromQuery] ListToDosQuery query,
            [FromServices] ListToDosHandler handler,
            [FromServices] ListToDosValidator validator)
        {
            return await ValidationPipeline.ExecuteAsync(query, validator,
                () => handler.HandleAsync(query, HttpContext.RequestAborted),
                HttpContext.RequestAborted);
        }

        [HttpGet("{id:guid}")]
        [TranslateResultToActionResult]
        [ProducesResponseType(typeof(ToDoDto), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<Result<ToDoDto>> GetById(
            Guid id,
            [FromServices] GetToDoByIdHandler handler)
        {
            return await handler.HandleAsync(id, HttpContext.RequestAborted);
        }

        [HttpPut("{id:guid}")]
        [TranslateResultToActionResult]
        [ProducesResponseType(typeof(ToDoDto), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        [ProducesResponseType(StatusCodes.Status422UnprocessableEntity)]
        public async Task<Result<ToDoDto>> Update(
            Guid id,
            [FromBody] UpdateToDoBody body,
            [FromServices] UpdateToDoHandler handler,
            [FromServices] UpdateToDoValidator validator)
        {
            var command = new UpdateToDoCommand(id, body.Title, body.DueDate, body.IsCompleted);
            return await ValidationPipeline.ExecuteAsync(command, validator,
                () => handler.HandleAsync(command, HttpContext.RequestAborted),
                HttpContext.RequestAborted);
        }

        [HttpDelete("{id:guid}")]
        [TranslateResultToActionResult]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<Result> Delete(
            Guid id,
            [FromServices] DeleteToDoHandler handler)
        {
            return await handler.HandleAsync(id, HttpContext.RequestAborted);
        }
    }
}
