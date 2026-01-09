'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Leaf, Globe, TrendingUp } from 'lucide-react';

const Impact: React.FC = () => {
    const { t } = useTranslation();

    return (
        <section id="impact" className="py-20 bg-emerald-50 text-emerald-950 relative overflow-hidden scroll-mt-16">
            {/* Decor */}
            <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 bg-emerald-100 rounded-full blur-3xl opacity-60"></div>
            <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 bg-teal-100 rounded-full blur-3xl opacity-60"></div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div className="text-center mb-16">
                    <span className="text-emerald-700 font-bold uppercase tracking-wider text-sm mb-2 block">{t("Sustainability")}</span>
                    <h2 className="text-3xl md:text-4xl font-bold mb-6 text-gray-900">{t("Our Impact on the World")}</h2>
                    <p className="text-gray-700 max-w-2xl mx-auto text-lg">
                        {t("GrocerBuddy isn't just about convenience. It's about reducing our carbon footprint and building sustainable communities, aligned with the UN Sustainable Development Goals.")}
                    </p>
                </div>

                <div className="grid md:grid-cols-3 gap-8 text-center">
                    {/* SDG 8 */}
                    <div className="bg-white p-8 rounded-2xl border border-emerald-100 shadow-sm hover:shadow-md transition-all">
                        <div className="h-16 w-16 mx-auto bg-[#A21942] rounded-xl flex items-center justify-center mb-6 shadow-lg rotate-3 hover:rotate-6 transition-transform text-white">
                            <span className="font-black text-2xl" style={{ color: 'white' }}>8</span>
                        </div>
                        <h3 className="text-xl font-bold mb-3 text-gray-900">{t("Decent Work & Growth")}</h3>
                        <p className="text-gray-700 text-sm leading-relaxed">
                            {t("Empowering community members with meaningful volunteer opportunities and supporting local businesses.")}
                        </p>
                    </div>

                    {/* SDG 10 */}
                    <div className="bg-white p-8 rounded-2xl border border-emerald-100 shadow-sm hover:shadow-md transition-all">
                        <div className="h-16 w-16 mx-auto bg-[#DD1367] rounded-xl flex items-center justify-center mb-6 shadow-lg -rotate-3 hover:-rotate-6 transition-transform text-white">
                            <span className="font-black text-2xl" style={{ color: 'white' }}>10</span>
                        </div>
                        <h3 className="text-xl font-bold mb-3 text-gray-900">{t("Reduced Inequalities")}</h3>
                        <p className="text-gray-700 text-sm leading-relaxed">
                            {t("Bridging gaps in our community by ensuring vulnerable neighbors have equal access to essential supplies.")}
                        </p>
                    </div>

                    {/* SDG 11 */}
                    <div className="bg-white p-8 rounded-2xl border border-emerald-100 shadow-sm hover:shadow-md transition-all">
                        <div className="h-16 w-16 mx-auto bg-[#FD9D24] rounded-xl flex items-center justify-center mb-6 shadow-lg rotate-3 hover:rotate-6 transition-transform text-white">
                            <span className="font-black text-2xl" style={{ color: 'white' }}>11</span>
                        </div>
                        <h3 className="text-xl font-bold mb-3 text-gray-900">{t("Sustainable Cities")}</h3>
                        <p className="text-gray-700 text-sm leading-relaxed">
                            {t("Building inclusive, safe, and resilient communities through shared resources and local support networks.")}
                        </p>
                    </div>
                </div>

                {/* Stats */}
                <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-8 border-t border-emerald-200 pt-12">
                    <div className="text-center">
                        <div className="text-3xl md:text-4xl font-bold text-emerald-700 mb-1">10k+</div>
                        <div className="text-xs md:text-sm text-emerald-900 uppercase tracking-wide font-semibold">{t("Trips Saved")}</div>
                    </div>
                    <div className="text-center">
                        <div className="text-3xl md:text-4xl font-bold text-emerald-700 mb-1">50t</div>
                        <div className="text-xs md:text-sm text-emerald-900 uppercase tracking-wide font-semibold">{t("CO2 Avoided")}</div>
                    </div>
                    <div className="text-center">
                        <div className="text-3xl md:text-4xl font-bold text-emerald-700 mb-1">5k+</div>
                        <div className="text-xs md:text-sm text-emerald-900 uppercase tracking-wide font-semibold">{t("Active Buddies")}</div>
                    </div>
                    <div className="text-center">
                        <div className="text-3xl md:text-4xl font-bold text-emerald-700 mb-1">100+</div>
                        <div className="text-xs md:text-sm text-emerald-900 uppercase tracking-wide font-semibold">{t("Communities")}</div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Impact;
