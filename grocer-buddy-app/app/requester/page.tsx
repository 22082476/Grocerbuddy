'use client';

import { motion } from "framer-motion";
import { ShoppingBag } from "lucide-react";
import HeaderHomeButton from "@/components/homeButton/HomeButton";
import { AccentButton } from "@/components/accentButton";
import { useSession } from "@/contexts/SessionContext";
import style from "./requester.module.css";

const RequesterHome = () => {
  const session = useSession();

  return (
    <motion.div
      className={style.dashboard_page}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
    >
      <HeaderHomeButton />
      <h1>Welcome, {session.firstName || "receiver"}!</h1>
      <p className={style.dashboard_intro}>Plan your next grocery run and keep your account details up to date.</p>

      <div className={style.dashboard_actions}>
        <div className={style.dashboard_card}>
          <div className={style.dashboard_card__text}>
            <span className={style.dashboard_card__title}>Plan an order</span>
            <span className={style.dashboard_card__subtitle}>Share your list and match with a nearby Buddy.</span>
          </div>
          <AccentButton href="/requester/order" icon={<ShoppingBag size={16} />}>
            Plan an order
          </AccentButton>
        </div>

        <form className={style.dashboard_logout} action="/api/auth/logout" method="post">
          <AccentButton type="submit" fullWidth>
            Logout
          </AccentButton>
        </form>
      </div>
    </motion.div>
  );
};

export default RequesterHome;
