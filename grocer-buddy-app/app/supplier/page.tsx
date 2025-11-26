'use client';

import { motion } from "framer-motion";
import { Route } from "lucide-react";
import HeaderHomeButton from "@/components/homeButton/HomeButton";
import { AccentButton } from "@/components/accentButton";
import { useSession } from "@/contexts/SessionContext";
import style from "./supplier.module.css";

const SupplierHome = () => {
  const session = useSession();

  return (
    <motion.div
      className={style.dashboard_page}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
    >
      <HeaderHomeButton />
      <h1>Welcome, {session.firstName || "supplier"}!</h1>
      <p className={style.dashboard_intro}>Share your upcoming supermarket trip so neighbors can send requests.</p>

      <div className={style.dashboard_actions}>
        <div className={style.dashboard_card}>
          <div className={style.dashboard_card__text}>
            <span className={style.dashboard_card__title}>Plan a trip</span>
            <span className={style.dashboard_card__subtitle}>Post your route and timing to start receiving orders.</span>
          </div>
          <AccentButton href="/supplier/deliver" icon={<Route size={16} />}>Plan a trip</AccentButton>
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

export default SupplierHome;
