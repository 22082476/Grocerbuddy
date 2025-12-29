'use client';

import React from 'react';
import '@/i18n'; // Import i18n configuration side-effects

interface I18nProviderProps {
    children: React.ReactNode;
}

const I18nProvider: React.FC<I18nProviderProps> = ({ children }) => {
    return <>{children}</>;
};

export default I18nProvider;
