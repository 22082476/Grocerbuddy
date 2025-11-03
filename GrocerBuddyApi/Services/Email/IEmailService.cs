using GrocerBuddyApi.Contracts;

namespace GrocerBuddyApi.Services.Email;

public interface IEmailService
{
    Task<bool> SendAsync(SendEmailRequest request, CancellationToken cancellationToken = default);
}
