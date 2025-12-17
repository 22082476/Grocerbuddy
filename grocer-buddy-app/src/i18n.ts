import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

export const resources = {
  en: {
    translation: {
      // Common
      "language": "Language",
      "english": "English",
      "spanish": "Spanish",

      // Page specific
      "welcomeMessage": "Welcome to GrocerBuddy!",
      "welcomeDescription":
        "Your personal grocery shopping assistant, how do you want to use our services?",
      "buttonRequest": "Request groceries",
      "buttonSupply": "Register a buddy trip",
      "buttonStatus": "Check buddy trip status",
      "buttonAccount": "Create an account",
      "buttonProfile": "Edit profile",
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
      "welcomeDescription":
        "Tu asistente personal de compras de comestibles, ¿cómo quieres usar nuestros servicios?",
      "buttonRequest": "Solicitar comestibles",
      "buttonSupply": "Registrar un viaje de amigo",
      "buttonStatus": "Verificar el estado del viaje del amigo",
      "buttonAccount": "Crear una cuenta",
      "buttonProfile": "Editar perfil",
    }
  }
} as const;

if (!i18n.isInitialized) {
  i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
      debug: process.env.NODE_ENV === 'development',
      fallbackLng: 'en',
      interpolation: { escapeValue: false },
      resources,
    });
}

export default i18n;
