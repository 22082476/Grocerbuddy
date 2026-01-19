using System.Text.Json.Serialization;

namespace GrocerBuddyApi.Models;

public class SupplierInputs
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;

    public int TownModelId { get; set; }
    public TownModel TownModel { get; set; } = null!; 

    public string Supermarket { get; set; } = string.Empty;
    public DateTime RequestedDateTime { get; set; }

    [JsonIgnore]
    public BuddyTrip? BuddyTrip { get; set; }
}
