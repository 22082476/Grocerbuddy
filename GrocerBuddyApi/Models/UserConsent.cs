using System.ComponentModel.DataAnnotations;

namespace GrocerBuddyApi.Models;

public class UserConsent
{
    public int Id { get; set; }

    [Required]
    public int UserId { get; set; }

    [MaxLength(50)]
    public string ConsentVersion { get; set; } = string.Empty;

    public DateTimeOffset ConsentAt { get; set; }

    public User User { get; set; } = null!;
}
