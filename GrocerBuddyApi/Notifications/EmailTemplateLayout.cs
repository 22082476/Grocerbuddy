using System.Text.Encodings.Web;

namespace GrocerBuddyApi.Notifications;

internal static class EmailTemplateLayout
{
    public static string Wrap(string title, string bodyHtml)
    {
        var safeTitle = HtmlEncoder.Default.Encode(title);

        return $"""
        <!doctype html>
        <html>
          <body style="margin:0;padding:0;background-color:#f3f4f6;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f3f4f6;padding:24px 12px;">
              <tr>
                <td align="center">
                  <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e5e7eb;">
                    <tr>
                      <td style="background:linear-gradient(135deg,#f7b500 0%,#ffe08a 100%);padding:24px;text-align:center;">
                        <div style="font-size:28px;font-weight:700;color:#111827;letter-spacing:0.3px;">GrocerBuddy</div>
                        <div style="margin-top:6px;font-size:12px;letter-spacing:2px;color:#1f2937;text-transform:uppercase;">{safeTitle}</div>
                      </td>
                    </tr>
                    <tr>
                      <td style="padding:24px;color:#1f2937;font-size:15px;line-height:1.6;">
                        {bodyHtml}
                      </td>
                    </tr>
                    <tr>
                      <td style="padding:18px 24px;color:#6b7280;font-size:12px;background:#f9fafb;text-align:center;">
                        GrocerBuddy - community powered grocery trips.
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
            </table>
          </body>
        </html>
        """;
    }
}
