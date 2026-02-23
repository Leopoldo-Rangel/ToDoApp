using FluentValidation;

namespace ToDoApp.Application.Features.ToDos.UpdateToDo
{
    public class UpdateToDoValidator : AbstractValidator<UpdateToDoCommand>
    {
        public UpdateToDoValidator()
        {
            RuleFor(x => x.Title).NotEmpty().MaximumLength(200);
        }
    }
}
