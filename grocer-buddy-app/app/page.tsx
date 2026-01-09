'use client';

import React from 'react';
import NavBar from '../src/components/landing/NavBar';
import Footer from '../src/components/landing/Footer';
import Hero from '../src/components/landing/Hero';
import Features from '../src/components/landing/Features';
import Impact from '../src/components/landing/Impact';

const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-white font-sans text-slate-900">
      <NavBar />
      <main>
        <Hero />
        <Features />
        <Impact />
      </main>
      <Footer />
    </div>
  );
};

export default LandingPage;
