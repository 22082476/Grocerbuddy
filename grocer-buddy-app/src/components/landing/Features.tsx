'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Truck, ShoppingCart, Heart, Users, Calendar, MapPin } from 'lucide-react';

const Features: React.FC = () => {
    const { t } = useTranslation();

    const features = [
        {
            icon: <ShoppingCart className="h-8 w-8 text-amber-500" />,
            title: t("Request Groceries"),
            description: t("Easily create a shopping list and request delivery from a friendly neighbor when you can't make it to the store.")
        },
        {
            icon: <Truck className="h-8 w-8 text-amber-500" />,
            title: t("Be a Supplier"),
            description: t("Going shopping anyway? Pick up groceries for someone nearby and earn small rewards while helping out.")
        },
        {
            icon: <Heart className="h-8 w-8 text-amber-500" />,
            title: t("Community Impact"),
            description: t("Build connections in your neighborhood and reduce carbon footprint by combining shopping trips.")
        }
    ];

    const valueProps = [
        {
            icon: <Users className="h-6 w-6 text-green-600" />,
            title: t("Trusted Community"),
            description: t("All buddies are verified to ensure safety and trust within the neighborhood.")
        },
        {
            icon: <Calendar className="h-6 w-6 text-green-600" />,
            title: t("Flexible Schedule"),
            description: t("Help out when it suits you. There are no fixed hours or commitments.")
        },
        {
            icon: <MapPin className="h-6 w-6 text-green-600" />,
            title: t("Local Focus"),
            description: t("Find requests and trips within walking or biking distance to keep it truly local.")
        }
    ];

    return (
        <section id="features" className="py-20 bg-gray-50 scroll-mt-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                {/* Intro */}
                <div className="text-center mb-16">
                    <h2 className="text-3xl font-bold text-gray-900 mb-4">{t("What You Can Do")}</h2>
                    <p className="text-lg text-gray-700 max-w-2xl mx-auto">
                        {t("Whether you need help with groceries or want to help others, GrocerBuddy makes it simple and rewarding.")}
                    </p>
                </div>

                {/* Main Features Grid */}
                <div className="grid md:grid-cols-3 gap-8 mb-20">
                    {features.map((feature, index) => (
                        <div key={index} className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                            <div className="h-14 w-14 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center mb-6 text-[#E7A400]">
                                {feature.icon}
                            </div>
                            <h3 className="text-xl font-bold text-gray-950 mb-3">{feature.title}</h3>
                            <p className="text-gray-800 leading-relaxed font-medium">
                                {feature.description}
                            </p>
                        </div>
                    ))}
                </div>

                {/* How It Works Section */}
                <div id="how-it-works" className="bg-white rounded-3xl p-8 lg:p-12 shadow-xl border border-gray-100">
                    <div className="grid lg:grid-cols-2 gap-12 items-center">
                        <div>
                            <span className="inline-block py-1 px-3 rounded-full bg-green-100 text-green-700 text-sm font-semibold mb-4">
                                {t("Simple & Secure")}
                            </span>
                            <h2 className="text-3xl font-bold text-gray-900 mb-6">
                                {t("How GrocerBuddy Works")}
                            </h2>
                            <div>
                                <div className="flex gap-4">
                                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#E7A400] text-black flex items-center justify-center font-bold">1</div>
                                    <div>
                                        <h4 className="text-lg font-bold text-gray-900 mb-1">{t("Sign Up & Verify")}</h4>
                                        <p className="text-gray-700">{t("Create your profile and complete a quick verification to join your local network.")}</p>
                                    </div>
                                </div>
                                <div className="flex gap-4">
                                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#E7A400] text-black flex items-center justify-center font-bold">2</div>
                                    <div>
                                        <h4 className="text-lg font-bold text-gray-900 mb-1">{t("Connect")}</h4>
                                        <p className="text-gray-700">{t("Post a grocery request or browse open requests near you.")}</p>
                                    </div>
                                </div>
                                <div className="flex gap-4">
                                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#E7A400] text-black flex items-center justify-center font-bold">3</div>
                                    <div>
                                        <h4 className="text-lg font-bold text-gray-900 mb-1">{t("Deliver & Earn")}</h4>
                                        <p className="text-gray-700">{t("Complete the delivery, get reimbursed securely, and earn a small reward + good karma!")}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="grid gap-6 sm:grid-cols-2">
                            {valueProps.map((prop, idx) => (
                                <div key={idx} className="p-5 bg-white border border-gray-200 rounded-xl shadow-sm">
                                    <div className="mb-3">{prop.icon}</div>
                                    <h4 className="font-bold text-gray-950 mb-1">{prop.title}</h4>
                                    <p className="text-sm text-gray-800 font-medium">{prop.description}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

            </div>
        </section>
    );
};

export default Features;
