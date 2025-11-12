import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
// nog ff kijken of we liever dit willen doen
// import "../public/locales/en/translation.json";
// import "../public/locales/es/translation.json";
// npm install i18next-http-backend

export const resources = {
  en: {
    translation: {
      // Common
      "language": "Language",
      "english": "English",
      "spanish": "Spanish",
      
      // Page specific
      "welcomeMessage": "Welcome to GrocerBuddy!",
      "welcomeDescription": "Your personal grocery shopping assistant, how do you want to use our services?"
    }
  },
  es: {
    translation: {
      // Common
      "language": "Idioma",
      "english": "Inglés",
      "spanish": "Español",
      
      // Page specific
      "welcomeMessage": "¡Bienvenido a GrocerBuddy!",
      "welcomeDescription": "Tu asistente personal de compras de comestibles, ¿cómo quieres usar nuestros servicios?"
    }
  }
} as const;

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    debug: true,
    fallbackLng: 'en', 
    interpolation: {
      escapeValue: false, 
    },
    resources: resources, 
  });

export default i18n;