using FluentValidation;

namespace ToDoApp.Application.Features.ToDos.CreateToDo
{
    public class CreateToDoValidator : AbstractValidator<CreateToDoCommand>
    {
        public CreateToDoValidator()
        {
            RuleFor(x => x.Title).NotEmpty().MaximumLength(200);
        }
    }
}
