using GrocerBuddyApi.Contracts;
using Microsoft.Extensions.Configuration;
using Resend;

namespace GrocerBuddyApi.Services.Email;

public sealed class ResendEmailService(IResend resend, IConfiguration configuration) : IEmailService
{
    public async Task<bool> SendAsync(SendEmailRequest request, CancellationToken cancellationToken = default)
    {
        var from = configuration["RESEND_FROM"] ?? Environment.GetEnvironmentVariable("RESEND_FROM");
        if (string.IsNullOrWhiteSpace(from)) return false;

        var message = new EmailMessage
        {
            From = from,
            Subject = string.IsNullOrWhiteSpace(request.Subject) ? "Hello" : request.Subject,
            HtmlBody = string.IsNullOrWhiteSpace(request.Html) ? "<strong>it works</strong>" : request.Html
        };
        message.To.Add(request.To);
        await resend.EmailSendAsync(message, cancellationToken);
        return true;
    }
}
