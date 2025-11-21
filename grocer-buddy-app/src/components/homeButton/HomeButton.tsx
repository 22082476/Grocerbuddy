'use client';

import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { AccentButton } from '@/components/accentButton';
import style from './homeButton.module.css';

const HeaderHomeButton: React.FC = () => {
  return (
    <nav className={style.accent_button_wrapper} aria-label="GrocerBuddy home navigation">
      <AccentButton
        href="/"
        aria-label="Return to GrocerBuddy home"
        icon={<ArrowLeft />}
      >
        Return to GrocerBuddy home
      </AccentButton>
    </nav>
  );
};

export default HeaderHomeButton;
