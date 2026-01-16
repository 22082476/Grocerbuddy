using System.Text.Encodings.Web;
using GrocerBuddyApi.Notifications;

namespace GrocerBuddyApi.Notifications.Users;

internal static class RegistrationEmailTemplates
{
    public static (string Subject, string Html) ForUser(User user, string loginUrl)
    {
        var fullName = $"{user.FirstName} {user.LastName}".Trim();
        var safeName = HtmlEncoder.Default.Encode(string.IsNullOrWhiteSpace(fullName) ? "there" : fullName);
        var safeRole = HtmlEncoder.Default.Encode(user.Role.ToString());
        var safeUrl = HtmlEncoder.Default.Encode(loginUrl);

        var body = $"""
        <p style="margin:0 0 12px 0;">Hi {safeName},</p>
        <p style="margin:0 0 12px 0;">Your GrocerBuddy account is confirmed. You are registered as a {safeRole}.</p>
        <p style="margin:0 0 18px 0;">You can now log in and start using the app.</p>
        <p style="margin:0 0 18px 0;">
          <a href="{safeUrl}" style="display:inline-block;padding:12px 20px;background:#111827;color:#ffffff;text-decoration:none;border-radius:999px;font-weight:600;">
            Log in
          </a>
        </p>
        <p style="margin:0 0 16px 0;font-size:13px;color:#4b5563;">
          If the button does not work, copy and paste this link into your browser:<br/>
          <a href="{safeUrl}" style="color:#111827;text-decoration:underline;">{safeUrl}</a>
        </p>
        <p style="margin:16px 0 0 0;">Team GrocerBuddy</p>
        """;

        var html = EmailTemplateLayout.Wrap("Registration Confirmed", body);
        return ("GrocerBuddy registration confirmed", html);
    }
}
