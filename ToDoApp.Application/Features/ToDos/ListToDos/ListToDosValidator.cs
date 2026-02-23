using FluentValidation;

namespace ToDoApp.Application.Features.ToDos.ListToDos
{
    public class ListToDosValidator : AbstractValidator<ListToDosQuery>
    {
        public ListToDosValidator()
        {
            RuleFor(x => x.Page).GreaterThanOrEqualTo(1);
            RuleFor(x => x.PageSize).InclusiveBetween(1, 100);
        }
    }
}
