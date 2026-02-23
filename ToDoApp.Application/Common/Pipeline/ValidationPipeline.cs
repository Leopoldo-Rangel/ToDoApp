using Ardalis.Result;
using Ardalis.Result.FluentValidation;
using FluentValidation;

namespace ToDoApp.Application.Common.Pipeline
{
    public static class ValidationPipeline
    {
        public static async Task<Result<TResult>> ExecuteAsync<TCommand, TResult>(
            TCommand command,
            IValidator<TCommand> validator,
            Func<Task<Result<TResult>>> handler,
            CancellationToken ct = default)
        {
            var validation = await validator.ValidateAsync(command, ct);
            if (!validation.IsValid)
                return Result<TResult>.Invalid(validation.AsErrors());

            return await handler();
        }

        public static async Task<Result> ExecuteAsync<TCommand>(
            TCommand command,
            IValidator<TCommand> validator,
            Func<Task<Result>> handler,
            CancellationToken ct = default)
        {
            var validation = await validator.ValidateAsync(command, ct);
            if (!validation.IsValid)
                return Result.Invalid(validation.AsErrors());

            return await handler();
        }
    }
}
