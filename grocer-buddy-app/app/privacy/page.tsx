'use client';

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import styles from "./legal.module.css";
import HeaderHomeButton from "@/components/homeButton/HomeButton";
import LanguageSwitcher from '@/components/languageSwitcher/LanguageSwitcher';

export default function PrivacyPage() {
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
      <h1>{t("Privacy Policy")}</h1>
      <p><strong>{t("Last updated")}</strong>: {t("January 2025")}</p>

      <div className={styles.summary}>
        <strong>{t("Plain-language summary:")}</strong>
        <p>
          {t("Privacy Summary")}
          {" "}<a href="mailto:privacy@grocerbuddy.eu">privacy@grocerbuddy.eu</a>{" "}
          {t("Privacy Summary End")}
        </p>
      </div>

      <h2>{t("1. Controller")}</h2>
      <p>
        {t("Privacy 1 Text")}<br />
        {t("Contact:")} <a href="mailto:privacy@grocerbuddy.eu">privacy@grocerbuddy.eu</a>
      </p>

      <h2>{t("2. Scope")}</h2>
      <p>
        {t("Privacy 2 Text")}
      </p>

      <h2>{t("3. Data we collect")}</h2>
      <ul>
        <li><strong>{t("Privacy 3 List 1")}</strong> {t("Privacy 3 List 1 Desc")}</li>
        <li><strong>{t("Privacy 3 List 2")}</strong> {t("Privacy 3 List 2 Desc")}</li>
        <li><strong>{t("Privacy 3 List 3")}</strong> {t("Privacy 3 List 3 Desc")}</li>
        <li>
          <strong>{t("Privacy 3 List 4")}</strong> {t("Privacy 3 List 4 Desc")}
        </li>
      </ul>
      <p>{t("Privacy 3 End")}</p>

      <h2>{t("4. Purposes & legal bases")}</h2>
      <ul>
        <li>{t("Privacy 4 List 1")}</li>
        <li>{t("Privacy 4 List 2")}</li>
        <li>{t("Privacy 4 List 3")}</li>
      </ul>

      <h2>{t("5. Cookies")}</h2>
      <p>
        {t("Privacy 5 Text")}
      </p>

      <h2>{t("6. Sharing")}</h2>
      <ul>
        <li>{t("Privacy 6 List 1")}</li>
        <li>
          {t("Privacy 6 List 2 Start")}{" "}<a href="https://resend.com" target="_blank">Resend</a>{" "}{t("Privacy 6 List 2 End")}
        </li>
        <li>
          {t("Privacy 6 List 3")}
        </li>
      </ul>

      <h2>{t("7. International transfers")}</h2>
      <p>
        {t("Privacy 7 Text")}
      </p>

      <h2>{t("8. Retention")}</h2>
      <ul>
        <li>{t("Privacy 8 List 1")}</li>
        <li>{t("Privacy 8 List 2")}</li>
        <li>{t("Privacy 8 List 3")}</li>
      </ul>

      <h2>{t("9. Your rights (GDPR)")}</h2>
      <p>
        {t("Privacy 9 Text")}
        {" "}<a href="mailto:privacy@grocerbuddy.eu">privacy@grocerbuddy.eu</a>. {t("Privacy 9 End")}
      </p>

      <h2>{t("10. Complaints")}</h2>
      <p>
        {t("Privacy 10 Text")}
      </p>

      <h2>{t("11. Security")}</h2>
      <p>
        {t("Privacy 11 Text")}
      </p>

      <h2>{t("12. Children")}</h2>
      <p>{t("Privacy 12 Text")}</p>

      <h2>{t("13. Changes")}</h2>
      <p>
        {t("Privacy 13 Text")}
      </p>

      <h2>{t("14. Contact")}</h2>
      <p>{t("Privacy 14 Text")} <a href="mailto:privacy@grocerbuddy.eu">privacy@grocerbuddy.eu</a>.</p>
    </main>
  );
}
