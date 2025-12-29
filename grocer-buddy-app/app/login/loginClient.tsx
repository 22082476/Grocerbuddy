'use client';

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useTranslation } from 'react-i18next';
import HeaderHomeButton from "@/components/homeButton/HomeButton";
import { AccentButton } from "@/components/accentButton";
import type { SessionUser } from "@/types/session";
import style from "../register/register.module.css";

type LoginForm = {
  email: string;
  password: string;
};

const buildInitialForm = (): LoginForm => ({
  email: "",
  password: "",
});

const LoginClient: React.FC = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [form, setForm] = useState<LoginForm>(buildInitialForm());
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loggedInName, setLoggedInName] = useState<string | null>(null);
  const [loggedInRole, setLoggedInRole] = useState<"Receiver" | "Supplier" | null>(null);
  const [transitioning, setTransitioning] = useState(false);

  useEffect(() => {
    if (searchParams?.get("unauthorized") === "1") {
      setError(t("Please log in to continue."));
    }
  }, [searchParams, t]);

  const canSubmit = useMemo(() => {
    const hasEmail = form.email.trim().length > 0;
    const hasPassword = form.password.trim().length > 0;
    return hasEmail && hasPassword;
  }, [form]);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          Email: form.email.trim(),
          Password: form.password,
        }),
      });

      if (response.status === 401) {
        throw new Error(t("Invalid email or password."));
      }

      if (!response.ok) {
        throw new Error(t("Unable to login right now."));
      }

      const data = await response.json();
      const result = data.user as SessionUser;
      const fullName = `${result.firstName} ${result.lastName}`.trim();
      setLoggedInName(fullName || "friend");
      setLoggedInRole(result.role);
      setForm((prev) => ({ ...prev, password: "" }));
      const route = result.role === "Supplier" ? "/supplier" : "/requester";
      setTransitioning(true);
      setTimeout(() => {
        router.push(route);
      }, 240);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("Unable to login right now."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      className={style.register_page}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <HeaderHomeButton href="/" label={t("Back to Home")} />
      <h1>{t("Log in")}</h1>
      <p>{t("Access your GrocerBuddy account securely.")}</p>

      <form className={style.register_form} onSubmit={handleSubmit}>
        <div className={`${style.register_form__role} ${style.register_form__full}`}>
          <span>{t("Log in to your account.")}</span>
          <Link href="/register">{t("Create an account")}</Link>
        </div>

        <div className={`${style.register_form__field} ${style.register_form__full}`}>
          <label htmlFor="email">{t("Email")}</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={handleChange}
            className={style.register_form__input}
            required
          />
        </div>

        <div className={`${style.register_form__field} ${style.register_form__full}`}>
          <label htmlFor="password">{t("Password")}</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            value={form.password}
            onChange={handleChange}
            className={style.register_form__input}
            required
          />
        </div>

        <div className={`${style.register_form__submit} ${style.register_form__full}`}>
          <AccentButton type="submit" disabled={submitting || !canSubmit} fullWidth>
            {submitting ? (
              <>
                <span className={style.register_form__spinner} aria-hidden="true" />
                {t("Signing in...")}
              </>
            ) : (
              t("Log in")
            )}
          </AccentButton>
        </div>
      </form>

      <div className={style.register_status} role="status" aria-live="polite">
        {error && <span className={style.register_error}>{error}</span>}
      </div>

      <AnimatePresence>
        {transitioning && (
          <motion.div
            className={style.register_choice__transition}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            aria-label="Redirecting"
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default LoginClient;
