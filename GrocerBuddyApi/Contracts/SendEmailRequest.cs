namespace GrocerBuddyApi.Contracts;

public sealed record SendEmailRequest(string To, string? Subject, string? Html);
