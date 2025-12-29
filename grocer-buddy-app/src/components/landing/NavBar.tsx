'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Menu, X, ShoppingBasket } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation';
import LanguageSwitcher from '@/components/languageSwitcher/LanguageSwitcher';

const NavBar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { t } = useTranslation();
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
  }, []);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  // Prevent hydration mismatch by not rendering translated text until client-side
  if (!mounted) {
    return (
      <nav className="fixed w-full z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex-shrink-0 flex items-center cursor-pointer" onClick={() => router.push('/')}>
              <ShoppingBasket className="h-8 w-8 text-amber-500" />
              <span className="ml-2 text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-amber-500 to-orange-600">
                GrocerBuddy
              </span>
            </div>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center space-x-8">
              <a href="#about" className="text-gray-700 hover:text-[#E7A400] transition-colors">
                About
              </a>
              <a href="#features" className="text-gray-700 hover:text-[#E7A400] transition-colors">
                Features
              </a>
              <a href="#impact" className="text-gray-700 hover:text-[#E7A400] transition-colors">
                Impact
              </a>
              <button
                onClick={() => router.push('/login')}
                className="text-gray-700 hover:text-[#E7A400] transition-colors font-medium"
              >
                Login
              </button>
              <button
                onClick={() => router.push('/register')}
                className="bg-[#E7A400] hover:bg-[#c68f02] text-black px-5 py-2 rounded-full font-medium transition-all shadow-lg hover:shadow-orange-500/30 transform hover:-translate-y-0.5"
              >
                Get Started
              </button>
              <LanguageSwitcher variant="light" />
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden flex items-center gap-4">
              <LanguageSwitcher variant="light" />
              <button
                onClick={toggleMenu}
                className="text-gray-600 hover:text-[#E7A400] focus:outline-none"
              >
                {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="md:hidden absolute w-full bg-white border-b border-gray-100 shadow-xl">
            <div className="px-4 pt-2 pb-6 space-y-2">
              <a href="#about" onClick={() => setIsOpen(false)} className="block px-3 py-2 text-base font-medium text-gray-700 hover:text-amber-500 hover:bg-gray-50 rounded-md">
                About
              </a>
              <a href="#features" onClick={() => setIsOpen(false)} className="block px-3 py-2 text-base font-medium text-gray-700 hover:text-amber-500 hover:bg-gray-50 rounded-md">
                Features
              </a>
              <a href="#impact" onClick={() => setIsOpen(false)} className="block px-3 py-2 text-base font-medium text-gray-700 hover:text-amber-500 hover:bg-gray-50 rounded-md">
                Impact
              </a>
              <div className="pt-4 flex flex-col space-y-3">
                <button
                  onClick={() => router.push('/requester/order')}
                  className="w-full text-center px-4 py-2 text-gray-600 font-medium border border-gray-200 rounded-lg hover:bg-gray-50"
                >
                  Login
                </button>
                <button
                  onClick={() => router.push('/register')}
                  className="w-full text-center px-4 py-2 bg-amber-500 text-white font-medium rounded-lg hover:bg-amber-600 shadow-md"
                >
                  Get Started
                </button>
              </div>
            </div>
          </div>
        )}
      </nav>
    );
  }

  return (
    <nav className="fixed w-full z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex-shrink-0 flex items-center cursor-pointer" onClick={() => router.push('/')}>
            <ShoppingBasket className="h-8 w-8 text-amber-500" />
            <span className="ml-2 text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-amber-500 to-orange-600">
              GrocerBuddy
            </span>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            <a href="#about" className="text-gray-700 hover:text-[#E7A400] transition-colors">
              {t('About')}
            </a>
            <a href="#features" className="text-gray-700 hover:text-[#E7A400] transition-colors">
              {t('Features')}
            </a>
            <a href="#impact" className="text-gray-700 hover:text-[#E7A400] transition-colors">
              {t('Impact')}
            </a>
            <button
              onClick={() => router.push('/login')}
              className="text-gray-700 hover:text-[#E7A400] transition-colors font-medium"
            >
              {t('Login')}
            </button>
            <button
              onClick={() => router.push('/register')}
              className="bg-[#E7A400] hover:bg-[#c68f02] text-black px-5 py-2 rounded-full font-medium transition-all shadow-lg hover:shadow-orange-500/30 transform hover:-translate-y-0.5"
            >
              {t('Get Started')}
            </button>
            <LanguageSwitcher variant="light" />
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center gap-4">
            <LanguageSwitcher variant="light" />
            <button
              onClick={toggleMenu}
              className="text-gray-600 hover:text-[#E7A400] focus:outline-none"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden absolute w-full bg-white border-b border-gray-100 shadow-xl">
          <div className="px-4 pt-2 pb-6 space-y-2">
            <a href="#about" onClick={() => setIsOpen(false)} className="block px-3 py-2 text-base font-medium text-gray-700 hover:text-amber-500 hover:bg-gray-50 rounded-md">
              {t('About')}
            </a>
            <a href="#features" onClick={() => setIsOpen(false)} className="block px-3 py-2 text-base font-medium text-gray-700 hover:text-amber-500 hover:bg-gray-50 rounded-md">
              {t('Features')}
            </a>
            <a href="#impact" onClick={() => setIsOpen(false)} className="block px-3 py-2 text-base font-medium text-gray-700 hover:text-amber-500 hover:bg-gray-50 rounded-md">
              {t('Impact')}
            </a>
            <div className="pt-4 flex flex-col space-y-3">
              <button
                onClick={() => router.push('/requester/order')}
                className="w-full text-center px-4 py-2 text-gray-600 font-medium border border-gray-200 rounded-lg hover:bg-gray-50"
              >
                {t('Login')}
              </button>
              <button
                onClick={() => router.push('/register')}
                className="w-full text-center px-4 py-2 bg-amber-500 text-white font-medium rounded-lg hover:bg-amber-600 shadow-md"
              >
                {t('Get Started')}
              </button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default NavBar;
