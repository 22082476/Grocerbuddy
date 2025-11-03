using System;
using System.Text.Json.Serialization;

public enum BuddyTripProgress
{
    Unmatched,
    Matched,
    InProgress,
    Finished
}

public class BuddyTrip
{
    public int Id { get; set; }

    public int RequesterInputsId { get; set; }

    [JsonIgnore]
    public RequesterInputs Requester { get; set; } = null!;

    public int? SupplierInputsId { get; set; }

    [JsonIgnore]
    public SupplierInputs? Supplier { get; set; }

    public int TownModelId { get; set; }

    [JsonIgnore]
    public TownModel Town { get; set; } = null!;

    public DateTime Date { get; set; }

    public BuddyTripProgress Progress { get; set; } = BuddyTripProgress.Unmatched;
}
