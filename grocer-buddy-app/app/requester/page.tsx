'use client';

import { motion } from "framer-motion";
import { MapPin, Settings, ShoppingBag, User, Users } from "lucide-react";
import HeaderHomeButton from "@/components/homeButton/HomeButton";
import { AccentButton } from "@/components/accentButton";
import { useSession } from "@/contexts/SessionContext";
import style from "./requester.module.css";

const RequesterHome = () => {
  const session = useSession();
  const displayName = session.profile?.displayName?.trim() || session.firstName || "receiver";

  return (
    <motion.div
      className={style.dashboard_page}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
    >
      <HeaderHomeButton />
      <h1>Welcome, {displayName}!</h1>
      <p className={style.dashboard_intro}>Plan your next grocery run and keep your account details up to date.</p>

      <div className={style.dashboard_actions}>
        <div className={style.dashboard_card}>
          <div className={style.dashboard_card__text}>
            <span className={style.dashboard_card__title}>Order</span>
            <span className={style.dashboard_card__subtitle}>Share your list and match with a nearby Buddy.</span>
          </div>
          <AccentButton href="/requester/order" icon={<ShoppingBag size={16} />}>
            Order
          </AccentButton>
        </div>

        <div className={style.dashboard_card}>
          <div className={style.dashboard_card__text}>
            <span className={style.dashboard_card__title}>See available trips</span>
            <span className={style.dashboard_card__subtitle}>Browse open Buddy trips and join one that fits.</span>
          </div>
          <AccentButton href="/requester/trips" icon={<Users size={16} />}>
            View trips
          </AccentButton>
        </div>

        <div className={style.dashboard_card}>
          <div className={style.dashboard_card__text}>
            <span className={style.dashboard_card__title}>My trips</span>
            <span className={style.dashboard_card__subtitle}>Check active and pending requests in one place.</span>
          </div>
          <AccentButton href="/requester/my-trips" icon={<MapPin size={16} />}>
            My trips
          </AccentButton>
        </div>

        <div className={style.dashboard_card}>
          <div className={style.dashboard_card__text}>
            <span className={style.dashboard_card__title}>Profile</span>
            <span className={style.dashboard_card__subtitle}>Update your address, contact info, and preferences.</span>
          </div>
          <AccentButton href="/profile" icon={<User size={16} />}>
            Profile
          </AccentButton>
        </div>

        <div className={style.dashboard_card}>
          <div className={style.dashboard_card__text}>
            <span className={style.dashboard_card__title}>Settings</span>
            <span className={style.dashboard_card__subtitle}>Manage notifications, language, and privacy.</span>
          </div>
          <AccentButton href="/requester/settings" icon={<Settings size={16} />}>
            Settings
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
