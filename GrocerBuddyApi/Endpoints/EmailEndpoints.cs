using GrocerBuddyApi.Contracts;
using GrocerBuddyApi.Services.Email;

namespace GrocerBuddyApi.Endpoints;

public static class EmailEndpoints
{
    public static void MapEmailEndpoints(this WebApplication app)
    {
        app.MapPost("/api/email/send", async (SendEmailRequest request, IEmailService emailService, CancellationToken cancellationToken) =>
        {
            var sent = await emailService.SendAsync(request, cancellationToken);
            return sent ? Results.Ok(new { sent = true }) : Results.Problem("RESEND_FROM missing.");
        }).WithOpenApi();
    }
}
