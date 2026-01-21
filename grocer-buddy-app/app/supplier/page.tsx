'use client';

import { motion } from "framer-motion";
import { Route, Settings, User } from "lucide-react";
// HeaderHomeButton intentionally removed for supplier dashboard (no home return)
import { AccentButton } from "@/components/accentButton";
import { useSession } from "@/contexts/SessionContext";
import { useSupplierContext } from "@/contexts/SupplierContext/SupplierContext";
import style from "./supplier.module.css";
import { useTranslation } from "react-i18next";

const SupplierHome = () => {
  const session = useSession();
  const supplierContext = useSupplierContext();
  const { t } = useTranslation();
  const displayName = session.profile?.displayName?.trim() || session.firstName || t("Supplier");

  return (
    <motion.div
      className={style.dashboard_page}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
    >

      <h1>{t("Welcome, {{name}}!", { name: displayName })}</h1>
      <p className={style.dashboard_intro}>{t("Share your upcoming supermarket trip so neighbors can send requests.")}</p>

      <div className={style.dashboard_card}>
        <div className={style.dashboard_card__text}>
          <span className={style.dashboard_card__title}>{t("Post Trip")}</span>
          <span className={style.dashboard_card__subtitle}>{t("Post your Trip and timing to start receiving orders.")}</span>
        </div>
        <AccentButton href="/supplier/post-trip" icon={<Route size={16} />}>{t("Post Trip")}</AccentButton>
      </div>

      <div className={style.dashboard_actions}>
        <div className={style.dashboard_card}>
          <div className={style.dashboard_card__text}>
            <span className={style.dashboard_card__title}>{t("Open Orders")}</span>
            <span className={style.dashboard_card__subtitle}>{t("Browse requests from neighbors who need a buddy.")}</span>
          </div>
          <AccentButton href="/supplier/open-orders" icon={<Route size={16} />}>{t("Open Orders")}</AccentButton>
        </div>

        <div className={style.dashboard_card}>
          <div className={style.dashboard_card__text}>
            <span className={style.dashboard_card__title}>{t("My Trips")}</span>
            <span className={style.dashboard_card__subtitle}>{t("Check your active trips and corresponding orders.")}</span>
          </div>
          <AccentButton href="/supplier/trips" icon={<Route size={16} />}>
            {t("My Trips")}
            {supplierContext?.anyTripsPending && (
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: "#dc2626",
                  color: "white",
                  borderRadius: "50%",
                  width: "18px",
                  height: "18px",
                  marginLeft: "5px",
                  fontWeight: "bold",
                  fontSize: "13px",
                  lineHeight: 1,
                }}
              >
                !
              </span>
            )}
          </AccentButton>
        </div>

        <div className={style.dashboard_card}>
          <div className={style.dashboard_card__text}>
            <span className={style.dashboard_card__title}>{t("Profile")}</span>
            <span className={style.dashboard_card__subtitle}>{t("Update your details and delivery preferences.")}</span>
          </div>
          <AccentButton href="/profile" icon={<User size={16} />}>{t("Profile")}</AccentButton>
        </div>

        <form className={style.dashboard_logout} action="/api/auth/logout" method="post">
          <AccentButton type="submit" fullWidth>
            {t("Logout")}
          </AccentButton>
        </form>
      </div>
    </motion.div>
  );
};

export default SupplierHome;
