import styles from "./legal.module.css";

export const metadata = {
  title: "GrocerBuddy - Terms of Use",
  description: "Terms of Use for the GrocerBuddy prototype.",
};

export default function TermsPage() {
  return (
    <main className={styles.legalPage}>
      <h1>Terms of Use</h1>
      <p><strong>Last updated:</strong> January 2025</p>

      <p>
        These Terms of Use ("Terms") govern your access to and use of the GrocerBuddy web application
        ("GrocerBuddy", "we", "us", "our"). GrocerBuddy is a non-commercial student project and
        prototype. It is provided for educational purposes only and is not operated by a registered
        company or charity. By using GrocerBuddy, you agree to these Terms.
      </p>

      <h2>1. Who operates GrocerBuddy</h2>
      <p>
        GrocerBuddy is a student project developed in the Netherlands (EU). There is no separate legal
        entity, VAT number, or commercial registration. Contact us at
        {" "}<a href="mailto:privacy@grocerbuddy.eu">privacy@grocerbuddy.eu</a>.
      </p>

      <h2>2. Service description</h2>
      <p>
        GrocerBuddy allows residents ("receivers") to request grocery help and volunteers ("suppliers")
        to offer it. The application uses basic account and address details to match people and can send
        basic notification emails. It is web-only, runs in a development environment, and is for
        coursework/demonstration only. Do not rely on it for emergencies.
      </p>

      <h2>3. Prototype-only and no guarantees</h2>
      <ul>
        <li>There is no marketplace, payment handling, or verified service.</li>
        <li>We do not verify identities or supervise offline interactions.</li>
        <li>Use the app at your own risk; you are responsible for real-world arrangements.</li>
      </ul>

      <h2>4. Eligibility</h2>
      <p>
        GrocerBuddy is intended for adults (18+) in Spain/Europe. If you are under 18, do not use it
        unless it is part of a supervised school exercise with appropriate consent.
      </p>

      <h2>5. Accounts</h2>
      <p>To use GrocerBuddy you must register with accurate details:</p>
      <ul>
        <li>First and last name, email, password, and role.</li>
        <li>Receivers must provide address information.</li>
        <li>Keep your login credentials secure and notify us of any misuse.</li>
      </ul>

      <h2>6. Acceptable use</h2>
      <p>You agree not to:</p>
      <ul>
        <li>Break any laws or harass or discriminate against others.</li>
        <li>Misrepresent yourself or attempt fraud.</li>
        <li>Scrape, reverse engineer, or disrupt the service.</li>
        <li>Upload unsafe or inappropriate content.</li>
      </ul>
      <p>We may suspend or remove accounts for misuse.</p>

      <h2>7. User content</h2>
      <p>
        You are responsible for the accuracy and legality of information you submit. We may remove data
        that is unsafe or inappropriate for an educational project.
      </p>

      <h2>8. No payments</h2>
      <p>
        GrocerBuddy does not process payments or donations. If users exchange money offline, GrocerBuddy
        has no role or liability.
      </p>

      <h2>9. Availability</h2>
      <p>
        The project may change or be shut down without notice. Features and storage may evolve at any
        time.
      </p>

      <h2>10. Intellectual property</h2>
      <p>
        All code and design remain with the GrocerBuddy Project Team or its licensors. You have a
        limited license to use GrocerBuddy for personal, non-commercial purposes.
      </p>

      <h2>11. Third-party services</h2>
      <p>
        We rely on providers such as Resend for email notifications. Their terms apply in addition to
        ours when handling personal data.
      </p>

      <h2>12. "As is" disclaimer</h2>
      <p>
        GrocerBuddy is provided "as is." We disclaim all warranties, including fitness for purpose,
        availability, and accuracy. You use the prototype at your own risk.
      </p>

      <h2>13. Limitation of liability</h2>
      <p>
        We are not liable for indirect or consequential damages, loss of data, or harm arising from user
        interactions. Where liability cannot be excluded, it is limited to the maximum extent permitted
        by law.
      </p>

      <h2>14. Indemnity</h2>
      <p>
        You agree to indemnify the GrocerBuddy Project Team against claims arising from your breach of
        these Terms or misuse of the service.
      </p>

      <h2>15. Termination</h2>
      <p>
        We may suspend or terminate access at any time. You may request account deletion via
        {" "}<a href="mailto:privacy@grocerbuddy.eu">privacy@grocerbuddy.eu</a>.
      </p>

      <h2>16. Governing law</h2>
      <p>
        These Terms are governed by Dutch law. Disputes will be handled by courts in the Netherlands.
      </p>

      <h2>17. Changes</h2>
      <p>
        We may update these Terms; the latest version date appears at the top. Continued use means you
        accept the updated Terms.
      </p>

      <h2>18. Contact</h2>
      <p>Email <a href="mailto:privacy@grocerbuddy.eu">privacy@grocerbuddy.eu</a>.</p>
    </main>
  );
}
