import { resources } from './i18n';

// type safety for the t function, ouwe
declare module 'react-i18next' {
  interface CustomTypeOptions {
    resources: typeof resources['en'];
  }
}