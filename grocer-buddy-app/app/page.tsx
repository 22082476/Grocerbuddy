'use client';

import '../src/i18n';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation';
import LanguageSwitcher from '../src/components/languageSwitcher/LanguageSwitcher';
import style from './welcome.module.css';

const WelcomePage: React.FC = () => {
  const { t } = useTranslation();
  const router = useRouter();

  return (
    <div className={style.main_div}>
      <h1>{t("welcomeMessage")}</h1>
      <p style={{ width: "80%", textAlign: "center" }}>{t("welcomeDescription")}</p>
      <div className={style.usage_selection_div}>
        <button className={style.status_button} onClick={() => router.push('/requester/order')}>
          {t("buttonRequest")}
        </button>
        <button className={style.status_button} onClick={() => router.push('/supplier/deliver')}>
          {t("buttonSupply")}
        </button>
        <button className={style.status_button} onClick={() => router.push('/buddy')}>
          {t("buttonStatus")}
        </button>
        <button className={style.status_button} onClick={() => router.push('/register')}>
          {t("buttonAccount")}
        </button>
        <button className={style.status_button} onClick={() => router.push('/profile')}>
          {t("buttonProfile")}
        </button>
      </div>
      <img className={style.welcome_img} src="/grocerbuddy-bag.png" alt="GrocerBuddy Bag" />
      <LanguageSwitcher />
    </div>
  );
};

export default WelcomePage;
