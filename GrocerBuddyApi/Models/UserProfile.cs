using System.ComponentModel.DataAnnotations;

namespace GrocerBuddyApi.Models;

public class UserProfile
{
    [Key]
    public int UserId { get; set; }

    [Required]
    public int TownModelId { get; set; }

    [MaxLength(120)]
    public string DisplayName { get; set; } = string.Empty;

    public User User { get; set; } = null!;

    public TownModel Town { get; set; } = null!;
}
