'use client';

import React from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { ShoppingBasket } from 'lucide-react';

const Footer: React.FC = () => {
    const { t } = useTranslation();
    const currentYear = new Date().getFullYear();

    return (
        <footer className="bg-black !text-white py-12 border-t border-gray-800">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid md:grid-cols-4 gap-8 mb-8">
                    <div className="col-span-1 md:col-span-2">
                        <div className="flex items-center mb-4">
                            <ShoppingBasket className="h-6 w-6 text-[#E7A400] mr-2" />
                            <span className="text-xl font-bold !text-white">GrocerBuddy</span>
                        </div>
                        <p className="text-sm !text-white max-w-xs mb-6">
                            {t("Connecting communities through shared grocery runs. Save time, save money, and save the planet.")}
                        </p>
                        <div className="flex space-x-4">
                            {/* Social Links */}
                            <a href="https://www.instagram.com" target="_blank" rel="noopener noreferrer" className="w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center hover:bg-[#E7A400] transition-colors cursor-pointer">
                                <span className="text-xs font-bold !text-white">IG</span>
                            </a>
                            <a href="https://x.com/" target="_blank" rel="noopener noreferrer" className="w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center hover:bg-[#E7A400] transition-colors cursor-pointer">
                                <span className="text-xs font-bold !text-white">X</span>
                            </a>
                            <a href="https://www.linkedin.com/" target="_blank" rel="noopener noreferrer" className="w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center hover:bg-[#E7A400] transition-colors cursor-pointer">
                                <span className="text-xs font-bold !text-white">LI</span>
                            </a>
                        </div>
                    </div>

                    <div>
                        <h4 className="!text-white font-semibold mb-4">{t("Product")}</h4>
                        <ul className="space-y-2 text-sm">
                            <li><a href="#features" className="!text-white hover:!text-[#E7A400] transition-colors">{t("Features")}</a></li>
                            <li><a href="#how-it-works" className="!text-white hover:!text-[#E7A400] transition-colors">{t("How it Works")}</a></li>
                            <li><a href="#impact" className="!text-white hover:!text-[#E7A400] transition-colors">{t("Impact")}</a></li>
                            <li><Link href="/register" className="!text-white hover:!text-[#E7A400] transition-colors">{t("Sign Up")}</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="!text-white font-semibold mb-4">{t("Legal")}</h4>
                        <ul className="space-y-2 text-sm">
                            <li><Link href="/terms" className="!text-white hover:!text-[#E7A400] transition-colors">{t("Terms of Service")}</Link></li>
                            <li><Link href="/privacy" className="!text-white hover:!text-[#E7A400] transition-colors">{t("Privacy Policy")}</Link></li>
                            {/* <li><Link href="#" className="!text-white hover:!text-[#E7A400] transition-colors">{t("Cookie Policy")}</Link></li> */}
                        </ul>
                    </div>
                </div>

                <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center text-sm !text-white">
                    <p className="!text-white">&copy; {currentYear} GrocerBuddy. {t("All rights reserved.")}</p>
                    <div className="flex items-center gap-4 mt-4 md:mt-0">
                        <p className="!text-white">{t("Designed for a sustainable future.")}</p>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
