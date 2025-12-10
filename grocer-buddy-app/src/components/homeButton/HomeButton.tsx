'use client';

import React from "react";
import { ArrowLeft } from "lucide-react";
import { AccentButton } from "@/components/accentButton";
import style from "./homeButton.module.css";

type Props = {
  href?: string;
  label?: string;
};

const HeaderHomeButton: React.FC<Props> = ({ href = "/", label = "Return to GrocerBuddy home" }) => {
  return (
    <nav className={style.accent_button_wrapper} aria-label="GrocerBuddy home navigation">
      <AccentButton href={href} aria-label={label} icon={<ArrowLeft />}>
        {label}
      </AccentButton>
    </nav>
  );
};

export default HeaderHomeButton;
