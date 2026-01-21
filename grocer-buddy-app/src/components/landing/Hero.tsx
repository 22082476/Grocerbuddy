'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { ArrowRight, CheckCircle } from 'lucide-react';

const Hero: React.FC = () => {
    const router = useRouter();
    const { t } = useTranslation();

    return (
        <section id="about" className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
            {/* Background Decor */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10">
                <div className="absolute top-[-10%] right-[-5%] w-96 h-96 bg-amber-400/20 rounded-full blur-3xl" />
                <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-orange-300/20 rounded-full blur-3xl" />
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid lg:grid-cols-2 gap-12 items-center">

                    {/* Text Content */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                    >
                        <div className="inline-flex items-center px-3 py-1 rounded-full bg-amber-50 text-amber-800 text-sm font-medium mb-6 border border-amber-200">
                            <span className="flex h-2 w-2 rounded-full bg-[#E7A400] mr-2 animate-pulse"></span>
                            {t("Community Driven Grocery Support")}
                        </div>

                        <h1 className="text-5xl lg:text-7xl font-extrabold tracking-tight text-gray-950 mb-6 leading-tight">
                            Your Friendly <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E7A400] to-orange-600">
                                Grocery Buddy
                            </span>
                        </h1>

                        <p className="text-xl text-gray-700 mb-8 max-w-lg leading-relaxed">
                            {t("Connect with local volunteers for grocery delivery or become a buddy to help your neighbors. Simple, sustainable, and community-focused.")}
                        </p>

                        <div className="flex flex-col sm:flex-row gap-4 mb-10">
                            <button
                                onClick={() => router.push('/register')}
                                className="inline-flex items-center justify-center px-8 py-4 text-base font-bold text-black transition-all bg-[#E7A400] rounded-xl hover:bg-[#c68f02] shadow-lg shadow-orange-500/20 hover:shadow-orange-500/30 transform hover:-translate-y-1"
                            >
                                {t("Join the Community")}
                                <ArrowRight className="ml-2 h-5 w-5" />
                            </button>
                            <button
                                onClick={() => router.push('#how-it-works')}
                                className="inline-flex items-center justify-center px-8 py-4 text-base font-bold text-gray-700 transition-all bg-white border border-gray-200 rounded-xl hover:bg-gray-50 hover:border-gray-300"
                            >
                                {t("How it Works")}
                            </button>
                        </div>

                        <div className="flex items-center gap-6 text-sm text-gray-700">
                            <div className="flex items-center gap-2">
                                <CheckCircle className="h-5 w-5 text-green-600" />
                                <span>{t("Verified Volunteers")}</span>
                            </div>
                        </div>
                    </motion.div>

                    {/* Hero Image / Graphic */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        className="relative lg:h-[600px] flex items-center justify-center"
                    >
                        <div className="relative w-full max-w-lg aspect-square">
                            {/* Decorative Elements */}
                            <div className="absolute inset-0 bg-gradient-to-tr from-amber-100 to-orange-50 rounded-[3rem] transform rotate-3 border border-white/50 shadow-2xl overflow-hidden">
                                <img
                                    src="/grocerbuddy-bag.png"
                                    alt="Grocer Buddy Bag"
                                    className="w-full h-full object-contain p-8 transform hover:scale-105 transition-transform duration-500 drop-shadow-2xl"
                                />
                            </div>

                            {/* Floating Card 1 */}
                            <motion.div
                                animate={{ y: [0, -10, 0] }}
                                transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                                className="absolute -top-6 -right-6 p-4 bg-white rounded-2xl shadow-xl border border-gray-100 max-w-[200px]"
                            >
                                <div className="flex items-center gap-3 mb-2">
                                    <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center text-green-700 font-bold">JD</div>
                                    <div>
                                        <p className="text-sm font-bold text-gray-900">{t("John Doe")}</p>
                                        <p className="text-xs text-gray-600">{t("Super Buddy")}</p>
                                    </div>
                                </div>
                                <p className="text-xs text-gray-700">"{t("Helping my neighbors has never been easier!")}"</p>
                            </motion.div>

                            {/* Floating Card 2 */}
                            <motion.div
                                animate={{ y: [0, 10, 0] }}
                                transition={{ repeat: Infinity, duration: 5, ease: "easeInOut", delay: 1 }}
                                className="absolute -bottom-8 -left-4 p-4 bg-white rounded-2xl shadow-xl border border-gray-100"
                            >
                                <div className="flex items-center gap-2 text-amber-500 font-bold">
                                    <img 
                                        src="image-DXDecT3Ip0rCJy8HyeBzAE9HvaqWDl" 
                                        alt="" 
                                        aria-hidden="true" 
                                        className="w-6 h-6" 
                                    />
                                    <span>{t("Helping neighbors daily")}</span>
                                </div>
                            </motion.div>
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
};

export default Hero;
