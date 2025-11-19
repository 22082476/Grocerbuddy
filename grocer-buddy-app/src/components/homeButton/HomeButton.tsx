'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import style from './homeButton.module.css';

type AccentButtonProps = {
  icon?: React.ReactNode;
  fullWidth?: boolean;
  children: React.ReactNode;
  className?: string;
} & React.ButtonHTMLAttributes<HTMLButtonElement>;

const AccentButton = React.forwardRef<HTMLButtonElement, AccentButtonProps>(
  ({ icon, fullWidth = false, children, className, ...props }, ref) => {
    const classes = [
      style.accent_button,
      fullWidth ? style.accent_button__full : '',
      className || '',
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <button ref={ref} className={classes} {...props}>
        {icon}
        <span className={style.accent_button__label}>{children}</span>
      </button>
    );
  },
);

AccentButton.displayName = 'AccentButton';

const HeaderHomeButton: React.FC = () => {
  const router = useRouter();

  const handleNavigation = () => router.push('/');

  return (
    <div
      className={style.accent_button_wrapper}
      role="navigation"
      aria-label="GrocerBuddy home navigation"
    >
      <AccentButton
        type="button"
        onClick={handleNavigation}
        aria-label="Back to GrocerBuddy home"
        icon={<ArrowLeft aria-hidden="true" className={style.accent_button__icon} />}
      >
        Return to login
      </AccentButton>
    </div>
  );
};

export { AccentButton };
export default HeaderHomeButton;
