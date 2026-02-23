namespace ToDoApp.Application.Common
{
    public record PaginatedResult<T>(List<T> Items, int TotalCount, int Page, int PageSize);
}
