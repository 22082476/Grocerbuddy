'use client';

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import styles from "./legal.module.css";
import HeaderHomeButton from "@/components/homeButton/HomeButton";
import LanguageSwitcher from '@/components/languageSwitcher/LanguageSwitcher';

export default function TermsPage() {
  const { t } = useTranslation();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;


  return (
    <main className={styles.legalPage}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <HeaderHomeButton href="/" label={t("Back to Home")} />
        <LanguageSwitcher variant="light" />
      </div>
      <h1>{t("Terms of Service")}</h1>
      <p><strong>{t("Last updated")}</strong>: {t("January 2025")}</p>

      <p>
        {t("Terms Intro")}
      </p>

      <h2>{t("1. Who operates GrocerBuddy")}</h2>
      <p>
        {t("Terms 1 Text")}
        {" "}<a href="mailto:privacy@grocerbuddy.eu">privacy@grocerbuddy.eu</a>.
      </p>

      <h2>{t("2. Service description")}</h2>
      <p>
        {t("Terms 2 Text")}
      </p>

      <h2>{t("3. Prototype-only and no guarantees")}</h2>
      <ul>
        <li>{t("Terms 3 List 1")}</li>
        <li>{t("Terms 3 List 2")}</li>
        <li>{t("Terms 3 List 3")}</li>
      </ul>

      <h2>{t("4. Eligibility")}</h2>
      <p>
        {t("Terms 4 Text")}
      </p>

      <h2>{t("5. Accounts")}</h2>
      <p>{t("Terms 5 Text")}</p>
      <ul>
        <li>{t("Terms 5 List 1")}</li>
        <li>{t("Terms 5 List 2")}</li>
        <li>{t("Terms 5 List 3")}</li>
      </ul>

      <h2>{t("6. Acceptable use")}</h2>
      <p>{t("Terms 6 Text")}</p>
      <ul>
        <li>{t("Terms 6 List 1")}</li>
        <li>{t("Terms 6 List 2")}</li>
        <li>{t("Terms 6 List 3")}</li>
        <li>{t("Terms 6 List 4")}</li>
      </ul>
      <p>{t("Terms 6 End")}</p>

      <h2>{t("7. User content")}</h2>
      <p>
        {t("Terms 7 Text")}
      </p>

      <h2>{t("8. No payments")}</h2>
      <p>
        {t("Terms 8 Text")}
      </p>

      <h2>{t("9. Availability")}</h2>
      <p>
        {t("Terms 9 Text")}
      </p>

      <h2>{t("10. Intellectual property")}</h2>
      <p>
        {t("Terms 10 Text")}
      </p>

      <h2>{t("11. Third-party services")}</h2>
      <p>
        {t("Terms 11 Text")}
      </p>

      <h2>{t("12. \"As is\" disclaimer")}</h2>
      <p>
        {t("Terms 12 Text")}
      </p>

      <h2>{t("13. Limitation of liability")}</h2>
      <p>
        {t("Terms 13 Text")}
      </p>

      <h2>{t("14. Indemnity")}</h2>
      <p>
        {t("Terms 14 Text")}
      </p>

      <h2>{t("15. Termination")}</h2>
      <p>
        {t("Terms 15 Text")}
        {" "}<a href="mailto:privacy@grocerbuddy.eu">privacy@grocerbuddy.eu</a>.
      </p>

      <h2>{t("16. Governing law")}</h2>
      <p>
        {t("Terms 16 Text")}
      </p>

      <h2>{t("17. Changes")}</h2>
      <p>
        {t("Terms 17 Text")}
      </p>

      <h2>{t("18. Contact")}</h2>
      <p>{t("Terms 18 Text")} <a href="mailto:privacy@grocerbuddy.eu">privacy@grocerbuddy.eu</a>.</p>
    </main>
  );
}
