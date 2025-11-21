using System.ComponentModel.DataAnnotations;

public class UserProfile
{
    [Key]
    public int UserId { get; set; }

    [MaxLength(2048)]
    public string? ProfilePhotoUrl { get; set; }

    [Required]
    public int TownModelId { get; set; }

    [Range(1, 50)]
    public int SearchRadiusKm { get; set; }

    [Range(1, int.MaxValue)]
    public int PreferredCapacity { get; set; }

    [MaxLength(120)]
    public string DisplayName { get; set; } = string.Empty;

    public User User { get; set; } = null!;

    public TownModel Town { get; set; } = null!;
}
