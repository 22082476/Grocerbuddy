
public class SupplierInputs
{
    public required int Id { get; set; }
    public required string Name { get; set; }
    public required string Email { get; set; }
    public required TownModel TownModel { get; set; }
    public required string Supermarket { get; set; }
    public required DateTime RequestedDateTime { get; set; }

}