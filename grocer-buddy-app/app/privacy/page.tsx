import styles from "./legal.module.css";

export const metadata = {
  title: "GrocerBuddy - Privacy Policy",
  description: "Privacy Policy for the GrocerBuddy prototype.",
};

export default function PrivacyPage() {
  return (
    <main className={styles.legalPage}>
      <h1>Privacy Policy</h1>
      <p><strong>Last updated:</strong> January 2025</p>

      <div className={styles.summary}>
        <strong>Plain-language summary:</strong>
        <p>
          GrocerBuddy is a non-commercial student project. We store basic account and address details
          to match grocery receivers with volunteer suppliers and send essential emails. There are no
          ads, analytics, or marketing emails. Production data lives in an Azure SQL database (local SQL
          is only used in development), and emails go through Resend (US) with GDPR safeguards. Email us
          at <a href="mailto:privacy@grocerbuddy.eu">privacy@grocerbuddy.eu</a> if you want your account
          deleted.
        </p>
      </div>

      <h2>1. Controller</h2>
      <p>
        GrocerBuddy Project Team (student project) - Netherlands, EU.<br />
        Contact: <a href="mailto:privacy@grocerbuddy.eu">privacy@grocerbuddy.eu</a>
      </p>

      <h2>2. Scope</h2>
      <p>
        Applies to the GrocerBuddy web app at grocerbuddy.eu and dev instances. Not applicable to
        external websites or offline interactions.
      </p>

      <h2>3. Data we collect</h2>
      <ul>
        <li><strong>Account data:</strong> first/last name, email, password hash, role.</li>
        <li><strong>Receiver address:</strong> street, city, province, postal code (for matching purposes).</li>
        <li><strong>Usage logs:</strong> minimal server logs (IP, browser info) for security/stability.</li>
        <li>
          <strong>Email data:</strong> Resend processes recipient address, content, and metadata to send
          notifications.
        </li>
      </ul>
      <p>No payment info, analytics, or sensitive data are intentionally collected.</p>

      <h2>4. Purposes &amp; legal bases</h2>
      <ul>
        <li>Operating accounts and matching volunteers (GDPR Art. 6(1)(b) - contract/performance).</li>
        <li>Sending essential communications (Art. 6(1)(b)).</li>
        <li>Security logs and development (Art. 6(1)(f) - legitimate interests).</li>
      </ul>

      <h2>5. Cookies</h2>
      <p>
        Only strictly necessary session/local storage. No analytics or advertising cookies, so no
        consent banner is shown.
      </p>

      <h2>6. Sharing</h2>
      <ul>
        <li>Hosting/database (Azure SQL in production; local SQL Server only in development).</li>
        <li>
          Email delivery via <a href="https://resend.com" target="_blank">Resend</a> (US) with SCCs/Data
          Privacy Framework.
        </li>
        <li>
          Educational context: anonymised data may be shown to teachers/examiners; we avoid exposing real
          user details when possible.
        </li>
      </ul>

      <h2>7. International transfers</h2>
      <p>
        Emails via Resend are processed in the US using GDPR safeguards (Standard Contractual Clauses /
        EU-US Data Privacy Framework).
      </p>

      <h2>8. Retention</h2>
      <ul>
        <li>Accounts kept while active; deletion requests processed within ~30 days.</li>
        <li>Server logs kept briefly (weeks/months) for security.</li>
        <li>Backups overwritten on a rolling basis.</li>
      </ul>

      <h2>9. Your rights (GDPR)</h2>
      <p>
        Access, correction, deletion, restriction, portability, objection, withdraw consent. Contact
        <a href="mailto:privacy@grocerbuddy.eu">privacy@grocerbuddy.eu</a>. We may need ID verification;
        we aim to respond within one month.
      </p>

      <h2>10. Complaints</h2>
      <p>
        Contact us first. You may also contact the Dutch Data Protection Authority (Autoriteit
        Persoonsgegevens) or your local EU authority.
      </p>

      <h2>11. Security</h2>
      <p>
        TLS (when deployed), BCrypt password hashing, limited DB access. This is a learning prototype,
        so do not reuse important passwords.
      </p>

      <h2>12. Children</h2>
      <p>Not intended for users under 18. Contact us to remove any data related to minors.</p>

      <h2>13. Changes</h2>
      <p>
        We may update this policy; the "Last updated" date will reflect changes. Continued use means you
        accept the updates.
      </p>

      <h2>14. Contact</h2>
      <p>Email <a href="mailto:privacy@grocerbuddy.eu">privacy@grocerbuddy.eu</a>.</p>
    </main>
  );
}
