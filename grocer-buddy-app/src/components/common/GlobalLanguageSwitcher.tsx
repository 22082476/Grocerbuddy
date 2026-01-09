'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import LanguageSwitcher from '@/components/languageSwitcher/LanguageSwitcher';
import '@/i18n';

const GlobalLanguageSwitcher: React.FC = () => {
    const pathname = usePathname();

    // Don't show on landing page, terms, or privacy as they have their own switchers/navbars
    if (pathname === '/' || pathname === '/terms' || pathname === '/privacy') return null;

    return (
        <div className="fixed top-5 right-5 z-50">
            <LanguageSwitcher variant="light" />
        </div>
    );
};

export default GlobalLanguageSwitcher;
