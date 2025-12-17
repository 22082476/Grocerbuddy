'use client';

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingBag, HeartHandshake } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import HomeButton from "@/components/homeButton/HomeButton";
import style from "./register.module.css";

const RegisterLanding: React.FC = () => {
  const router = useRouter();
  const [pendingRole, setPendingRole] = useState<"receiver" | "supplier" | null>(null);
  const [transitioning, setTransitioning] = useState(false);

  const startTransition = (role: "receiver" | "supplier") => {
    if (transitioning) return;
    setPendingRole(role);
    setTransitioning(true);
  };

  useEffect(() => {
    if (!transitioning || !pendingRole) return;
    const timeout = setTimeout(() => router.push(`/register/${pendingRole}`), 320);
    return () => clearTimeout(timeout);
  }, [pendingRole, transitioning, router]);

  const receiverTitleId = "register-receiver-title";
  const receiverDetailsId = "register-receiver-details";
  const supplierTitleId = "register-supplier-title";
  const supplierDetailsId = "register-supplier-details";

  const handleCardKeyDown = (role: "receiver" | "supplier") => (
    event: React.KeyboardEvent<HTMLElement>
  ) => {
    if (
      event.key === "Enter" ||
      event.key === " " ||
      event.key === "Spacebar"
    ) {
      event.preventDefault();
      startTransition(role);
    }
  };

  const handleCardButtonClick = (role: "receiver" | "supplier") => (
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    event.stopPropagation();
    startTransition(role);
  };

  return (
    <div className={style.register_choice}>
      <HomeButton />
      <h1 className={style.register_choice__brand}>GrocerBuddy</h1>
      <p className={style.register_choice__intro}>
        Pick how you'd like to join the GrocerBuddy community.
      </p>

      <div className={style.register_choice__options}>
        <motion.article
          className={style.register_choice__card}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
          whileHover={{ y: -2 }}
          role="button"
          tabIndex={0}
          aria-labelledby={receiverTitleId}
          aria-describedby={receiverDetailsId}
          onKeyDown={handleCardKeyDown("receiver")}
          onClick={() => startTransition("receiver")}
        >
          <div className={style.register_choice__icon} aria-hidden="true">
            <ShoppingBag size={44} strokeWidth={1.8} />
          </div>
          <h2 id={receiverTitleId} className={style.register_choice__title}>
            Get Groceries
          </h2>
          <span className={style.register_choice__label}>Receiver</span>
          <ul id={receiverDetailsId}>
            <li>Use GrocerBuddy to request the groceries you need.</li>
            <li>Pair with nearby suppliers who can deliver to you.</li>
          </ul>
          <motion.button
            type="button"
            className={style.register_choice__cta}
            whileTap={{ scale: 0.96 }}
            aria-label="Continue registering as a receiver"
            onClick={handleCardButtonClick("receiver")}
          >
            Continue as receiver
          </motion.button>
        </motion.article>

        <motion.article
          className={style.register_choice__card}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          whileHover={{ y: -2 }}
          role="button"
          tabIndex={0}
          aria-labelledby={supplierTitleId}
          aria-describedby={supplierDetailsId}
          onKeyDown={handleCardKeyDown("supplier")}
          onClick={() => startTransition("supplier")}
        >
          <div className={style.register_choice__icon} aria-hidden="true">
            <HeartHandshake size={44} strokeWidth={1.8} />
          </div>
          <h2
            id={supplierTitleId}
            className={`${style.register_choice__title} ${style.register_choice__title_alt}`}
          >
            Become a Supplier
          </h2>
          <span className={style.register_choice__label}>Supplier</span>
          <ul id={supplierDetailsId}>
            <li>Help neighbors by sharing your planned supermarket trips.</li>
            <li>Receive organized requests and deliver where it matters.</li>
          </ul>
          <motion.button
            type="button"
            className={style.register_choice__cta}
            whileTap={{ scale: 0.96 }}
            aria-label="Continue registering as a supplier"
            onClick={handleCardButtonClick("supplier")}
          >
            Continue as supplier
          </motion.button>
        </motion.article>
      </div>

      <p className={style.register_choice__login}>
        Already have an account? <Link href="/login">Log in</Link>
      </p>

      {/* Back link removed — root now redirects to /login and register chooser has its own navigation */}

      <AnimatePresence>
        {transitioning && (
          <motion.div
            className={style.register_choice__transition}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default RegisterLanding;
