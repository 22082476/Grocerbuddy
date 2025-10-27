public class RequesterInputController
{
    private readonly ApplicationDbContext _context;

    public RequesterInputController(ApplicationDbContext context)
    {
        _context = context;
    }
}