'use client';

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from 'react-i18next';
import { AccentButton } from "@/components/accentButton";
import HeaderHomeButton from "@/components/homeButton/HomeButton";
import { CURRENT_LEGAL_VERSION } from "@/config/legal";
import { createUser } from "@/services/userApi";
import style from "../register.module.css";

type UserRole = "Receiver" | "Supplier";

type RegisterForm = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  province: string;
  postalCode: string;
};

const buildInitialForm = (): RegisterForm => ({
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  province: "",
  postalCode: "",
});

const Register: React.FC = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const pathname = usePathname(); // e.g., /register/supplier
  const roleParam = pathname.split("/")[2]; // get role from URL

  const selectedRole = useMemo<UserRole>(() => {
    if (roleParam?.toLowerCase() === "supplier") return "Supplier";
    return "Receiver";
  }, [roleParam]);

  const [form, setForm] = useState<RegisterForm>(() => buildInitialForm());
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [transitioning, setTransitioning] = useState(false);
  const isReceiver = selectedRole === "Receiver";

  useEffect(() => {
    setForm(buildInitialForm());
    setSuccess(null);
    setError(null);
    setAcceptedTerms(false);
  }, [selectedRole]);

  const hasAllRequiredFields = useMemo(() => {
    const isFieldFilled = (value: string) => value.trim().length > 0;
    const commonFields: Array<keyof RegisterForm> = ["firstName", "lastName", "email", "password"];
    const receiverFields: Array<keyof RegisterForm> = ["addressLine1", "city", "province", "postalCode"];

    const commonComplete = commonFields.every((field) => isFieldFilled(form[field]));
    const receiverComplete = !isReceiver || receiverFields.every((field) => isFieldFilled(form[field]));

    return commonComplete && receiverComplete;
  }, [form, isReceiver]);

  const canSubmit = hasAllRequiredFields && acceptedTerms;

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleTermsChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setAcceptedTerms(event.target.checked);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setSuccess(null);
    setError(null);

    try {
      const consentTimestamp = new Date().toISOString();
      await createUser({
        FirstName: form.firstName.trim(),
        LastName: form.lastName.trim(),
        Email: form.email.trim(),
        Password: form.password,
        Role: selectedRole,
        AddressLine1: isReceiver ? form.addressLine1.trim() : null,
        AddressLine2: isReceiver ? (form.addressLine2.trim() || null) : null,
        City: isReceiver ? form.city.trim() : null,
        Province: isReceiver ? form.province.trim() : null,
        PostalCode: isReceiver ? form.postalCode.trim() : null,
        ConsentVersion: CURRENT_LEGAL_VERSION,
        ConsentAt: consentTimestamp,
      });
      setSuccess(t("Registered successfully. Redirecting to login..."));
      setForm(buildInitialForm());
      setTransitioning(true);
      setTimeout(() => router.push("/login"), 240);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("Something went wrong."));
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
      <HeaderHomeButton href="/register" label={t("Return to register")} />
      <h1>{t("Register")}</h1>
      <p>{t("Create your GrocerBuddy profile to become a supplier or receiver.")}</p>
      <form className={style.register_form} onSubmit={handleSubmit}>
        <div className={`${style.register_form__role} ${style.register_form__full}`}>
          <span>{t("Registering as")} {t(selectedRole.toLowerCase() as "receiver" | "supplier")}.</span>
          <button type="button" onClick={() => router.push("/register")}>
            {t("Pick a different role")}
          </button>
        </div>

        <div className={style.register_form__field}>
          <label htmlFor="firstName">{t("First name")}</label>
          <input id="firstName" name="firstName" value={form.firstName} onChange={handleChange} className={style.register_form__input} required />
        </div>
        <div className={style.register_form__field}>
          <label htmlFor="lastName">{t("Last name")}</label>
          <input id="lastName" name="lastName" value={form.lastName} onChange={handleChange} className={style.register_form__input} required />
        </div>
        <div className={`${style.register_form__field} ${style.register_form__full}`}>
          <label htmlFor="email">{t("Email")}</label>
          <input id="email" type="email" name="email" value={form.email} onChange={handleChange} className={style.register_form__input} required />
        </div>
        <div className={`${style.register_form__field} ${style.register_form__full}`}>
          <label htmlFor="password">{t("Password")}</label>
          <input id="password" type="password" name="password" value={form.password} onChange={handleChange} className={style.register_form__input} required />
        </div>

        {isReceiver && (
          <>
            <div className={`${style.register_form__field} ${style.register_form__full}`}>
              <label htmlFor="addressLine1">{t("Address line 1")}</label>
              <input id="addressLine1" name="addressLine1" value={form.addressLine1} onChange={handleChange} className={style.register_form__input} required />
            </div>
            <div className={`${style.register_form__field} ${style.register_form__full}`}>
              <label htmlFor="addressLine2">{t("Address line 2")}</label>
              <input id="addressLine2" name="addressLine2" value={form.addressLine2} onChange={handleChange} className={style.register_form__input} placeholder={t("Optional")} />
            </div>
            <div className={style.register_form__field}>
              <label htmlFor="city">{t("City")}</label>
              <input id="city" name="city" value={form.city} onChange={handleChange} className={style.register_form__input} required />
            </div>
            <div className={style.register_form__field}>
              <label htmlFor="province">{t("Province")}</label>
              <input id="province" name="province" value={form.province} onChange={handleChange} className={style.register_form__input} required />
            </div>
            <div className={style.register_form__field}>
              <label htmlFor="postalCode">{t("Postal code")}</label>
              <input id="postalCode" name="postalCode" value={form.postalCode} onChange={handleChange} className={style.register_form__input} required />
            </div>
          </>
        )}

        <div className={`${style.register_form__checkbox} ${style.register_form__full}`}>
          <label htmlFor="acceptTerms">
            <input
              id="acceptTerms"
              type="checkbox"
              checked={acceptedTerms}
              onChange={handleTermsChange}
              required
            />
            <span>
              {t("I agree to the")}{" "}
              <Link href="/terms" target="_blank" rel="noreferrer">
                {t("Terms of Use")}
              </Link>{" "}
              {t("and")}{" "}
              <Link href="/privacy" target="_blank" rel="noreferrer">
                {t("Privacy Policy")}
              </Link>
              .
            </span>
          </label>
        </div>

        <div className={`${style.register_form__submit} ${style.register_form__full}`}>
          <AccentButton type="submit" disabled={submitting || !canSubmit} fullWidth>
            {submitting ? (
              <>
                <span className={style.register_form__spinner} aria-hidden="true" />
                {t("Submitting...")}
              </>
            ) : (
              t("Register")
            )}
          </AccentButton>
        </div>
      </form>

      <div className={style.register_status}>
        {success && <span>{success}</span>}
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

export default Register;
