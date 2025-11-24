'use client';

import { motion } from "framer-motion";
import HeaderHomeButton from "@/components/homeButton/HomeButton";
import { AccentButton } from "@/components/accentButton";
import { useSession } from "@/contexts/SessionContext";
import style from "../register/register.module.css";

const RequesterHome = () => {
  const session = useSession();

  return (
    <motion.div
      className={style.register_page}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
    >
      <HeaderHomeButton />
      <h1>Welcome, {session.firstName || "receiver"}!</h1>
      <p>You are signed in as a receiver. Explore your dashboard here.</p>
      <form action="/api/auth/logout" method="post">
        <AccentButton type="submit">Logout</AccentButton>
      </form>
    </motion.div>
  );
};

export default RequesterHome;
