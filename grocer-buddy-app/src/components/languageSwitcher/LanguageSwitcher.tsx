import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Flag from 'react-world-flags';



interface LanguageSwitcherProps {
    variant?: 'light' | 'dark';
}

const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({ variant = 'light' }) => {
    const { i18n } = useTranslation();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    const changeLanguage = (lng: string) => {
        i18n.changeLanguage(lng);
    };

    if (!mounted) return null;

    const containerClasses = variant === 'dark'
        ? "bg-gray-900 border-gray-700"
        : "bg-white border-gray-200 border shadow-sm";

    const buttonBaseClasses = "flex items-center gap-1 px-3 py-1 rounded-full transition-all text-sm font-medium";

    // Helper for inactive button styles
    const getInactiveClasses = () => variant === 'dark'
        ? "text-gray-400 hover:text-white"
        : "text-gray-500 hover:text-black hover:bg-gray-50";

    return (
        <div className={`flex items-center rounded-full p-1 border ${containerClasses}`}>
            <button
                onClick={() => changeLanguage('en')}
                className={`${buttonBaseClasses} ${i18n.language === 'en' ? 'bg-[#E7A400] text-black shadow-sm' : getInactiveClasses()}`}
            >
                <Flag code="US" height="12" className="w-4 h-3 object-cover rounded-[1px]" />
                EN
            </button>
            <button
                onClick={() => changeLanguage('es')}
                className={`${buttonBaseClasses} ${i18n.language === 'es' ? 'bg-[#E7A400] text-black shadow-sm' : getInactiveClasses()}`}
            >
                <Flag code="ES" height="12" className="w-4 h-3 object-cover rounded-[1px]" />
                ES
            </button>
        </div>
    );
}

export default LanguageSwitcher;
