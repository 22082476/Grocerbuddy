using System.Text.Json.Serialization;

namespace GrocerBuddyApi.Models;

public class RequesterInputs
{
    public int Id { get; set; }
    public required string Name { get; set; }
    public required string Email { get; set; }
    public int TownModelId { get; set; }
    public required TownModel TownModel { get; set; } = null!;
    public required string Needs { get; set; }

    [JsonIgnore]
    public BuddyTrip? BuddyTrip { get; set; }
}
