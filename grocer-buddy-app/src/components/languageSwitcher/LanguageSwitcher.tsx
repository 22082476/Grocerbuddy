import React from 'react';
import { useTranslation } from 'react-i18next';
import Flag from 'react-world-flags';
import './LanguageSwitcher.styles.css';

const LanguageSwitcher: React.FC = () => {
  const { i18n } = useTranslation();

    const changeLanguage = (lng: string) => {
        i18n.changeLanguage(lng);
    };

    return (
        <div className="language-switcher">
            <span>{i18n.language == "es" ? "En" : "Es"}: </span>
            <div className="flag-container" onClick={() => i18n.language == "en" ? changeLanguage("es") : changeLanguage("en")}>
                {
                    i18n.language == "es" ?
                        <Flag
                            code="US"
                            className="flag-icon"
                            onClick={() => changeLanguage("en")}
                            alt="English"
                        />
                    :
                        <Flag
                            code="ES"
                            className="flag-icon"
                            onClick={() => changeLanguage("es")}
                            alt="Spanish"
                        />
                }       
            </div>
            {/* <button onClick={() => changeLanguage('en')}>{t('english')}</button>
            <button onClick={() => changeLanguage('es')}>{t('spanish')}</button> */}
        </div>
    );
}

export default LanguageSwitcher;
