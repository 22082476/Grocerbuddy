'use client';


import React, { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { motion } from "framer-motion";
import HeaderHomeButton from "@/components/homeButton/HomeButton";
import AccentButton from "@/components/accentButton";
import { useSession } from "@/contexts/SessionContext";
import { buildApiUrl } from "@/config/api";
import {
  fetchUserProfile,
  updateUserProfile,
  UpdateUserProfilePayload,
  UserProfileDto,
  fetchUserById,
  updateUser,
  UpdateUserPayload,
} from "@/services/userApi";
import style from "./profile.module.css";

type TownOption = {
  id: number;
  name: string;
};

type ProfileForm = {
  displayName: string;
  townModelId: number;
  addressLine1: string;
  addressLine2: string;
  city: string;
  province: string;
  postalCode: string;
};

const buildDefaultForm = (townId?: number): ProfileForm => ({
  displayName: "",
  townModelId: townId ?? 0,
  addressLine1: "",
  addressLine2: "",
  city: "",
  province: "",
  postalCode: "",
});

const ProfilePage: React.FC = () => {
  const { t } = useTranslation();
  const session = useSession();
  const [towns, setTowns] = useState<TownOption[]>([]);
  const [form, setForm] = useState<ProfileForm>(() => buildDefaultForm());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const requiresAddress = session.role === "Receiver";
  const postalPattern = /^[A-Za-z0-9\s-]{3,10}$/;
  const dashboardHref = session.role === "Supplier" ? "/supplier" : "/requester";
  const dashboardLabel = t("Back to dashboard");

  const loadTowns = async (): Promise<TownOption[]> => {
    const response = await fetch(buildApiUrl("/api/TownModel"), {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });

    if (!response.ok) {
      throw new Error(t("Failed to load towns."));
    }

    const raw: Array<{ id: number; townName: string }> = await response.json();
    return raw.map((town) => ({
      id: town.id,
      name: town.townName,
    }));
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setStatus(null);
      setError(null);
      try {
        const [townList, profile, user] = await Promise.all([
          loadTowns(),
          fetchUserProfile(session.id),
          fetchUserById(session.id),
        ]);
        const fallbackTownId = profile?.townModelId ?? townList[0]?.id ?? 0;

        setTowns(townList);
        const derivedName =
          profile?.displayName?.trim() ||
          `${user.firstName} ${user.lastName}`.trim() ||
          `${session.firstName} ${session.lastName}`.trim() ||
          "User";
        setForm({
          displayName: derivedName,
          townModelId: fallbackTownId,
          addressLine1: user.addressLine1 ?? "",
          addressLine2: user.addressLine2 ?? "",
          city: user.city ?? "",
          province: user.province ?? "",
          postalCode: user.postalCode ?? "",
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : t("Could not load profile."));
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [session.id, session.firstName, session.lastName]);

  const canSubmit = useMemo(() => {
    const nameValid = form.displayName.trim().length > 0;
    const hasTown = form.townModelId > 0;
    const addressValid =
      !requiresAddress ||
      (form.addressLine1.trim().length > 0 &&
        form.city.trim().length > 0 &&
        form.province.trim().length > 0 &&
        form.postalCode.trim().length > 0 &&
        postalPattern.test(form.postalCode.trim()));
    return nameValid && hasTown && addressValid;
  }, [form, requiresAddress, postalPattern]);

  const validateForm = (): Record<string, string> => {
    const errors: Record<string, string> = {};
    if (!form.displayName.trim()) {
      errors.displayName = t("Display name is required.");
    }
    if (!form.townModelId || Number.isNaN(form.townModelId)) {
      errors.townModelId = t("Pick a town.");
    }
    if (requiresAddress) {
      if (!form.addressLine1.trim()) errors.addressLine1 = t("Address line 1 is required for receivers.");
      if (!form.city.trim()) errors.city = t("City is required for receivers.");
      if (!form.province.trim()) errors.province = t("Province is required for receivers.");
      if (!form.postalCode.trim()) {
        errors.postalCode = t("Postal code is required for receivers.");
      } else if (!postalPattern.test(form.postalCode.trim())) {
        errors.postalCode = t("Postal code must be 3-10 letters/numbers.");
      }
    }
    return errors;
  };

  const handleInputChange =
    (field: keyof ProfileForm) => (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const value = event.target.value;
      const numericFields: Array<keyof ProfileForm> = ["townModelId"];
      setForm((prev) => ({
        ...prev,
        [field]: numericFields.includes(field) ? Number(value) : value,
      }));
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setStatus(null);
    setError(null);
    const validation = validateForm();
    setFieldErrors(validation);
    if (Object.keys(validation).length > 0) {
      setSaving(false);
      setError(t("Please fix the highlighted fields and try again."));
      return;
    }

    try {
      const userPayload: UpdateUserPayload = {
        addressLine1: form.addressLine1.trim() || null,
        addressLine2: form.addressLine2.trim() || null,
        city: form.city.trim() || null,
        province: form.province.trim() || null,
        postalCode: form.postalCode.trim() || null,
      };

      const profilePayload: UpdateUserProfilePayload = {
        displayName: form.displayName.trim(),
        townModelId: form.townModelId,
      };

      const updatedUser = requiresAddress
        ? await updateUser(session.id, userPayload)
        : {
          addressLine1: form.addressLine1 || null,
          addressLine2: form.addressLine2 || null,
          city: form.city || null,
          province: form.province || null,
          postalCode: form.postalCode || null,
        };
      const response: UserProfileDto = await updateUserProfile(session.id, profilePayload);
      setStatus(t("Profile saved."));
      const persistedName = response.displayName?.trim() || "User";
      setForm({
        displayName: persistedName,
        townModelId: response.townModelId,
        addressLine1: updatedUser.addressLine1 ?? "",
        addressLine2: updatedUser.addressLine2 ?? "",
        city: updatedUser.city ?? "",
        province: updatedUser.province ?? "",
        postalCode: updatedUser.postalCode ?? "",
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : t("Could not save profile."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={style.profile_page}>
      <HeaderHomeButton href={dashboardHref} label={dashboardLabel} />
      <motion.div
        className={style.profile_shell}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        <div className={style.profile_header}>
          <div className={style.profile_header__copy}>
            <span className={style.profile_kicker}>{t("Account")}</span>
            <h1>{t("Edit your GrocerBuddy profile")}</h1>
            <p>{t("Update your details so we can match you with the right neighbors.")}</p>
          </div>
        </div>

        <form className={style.profile_form} onSubmit={handleSubmit}>
          <div className={style.profile_form__field}>
            <label htmlFor="displayName">{t("Display name")}</label>
            <input
              id="displayName"
              name="displayName"
              type="text"
              value={form.displayName}
              onChange={handleInputChange("displayName")}
              className={style.profile_form__input}
              required
            />
            <small className={style.profile_hint}>{t("Shown to other users. Keep it friendly.")}</small>
            {fieldErrors.displayName && <small className={style.profile_error}>{fieldErrors.displayName}</small>}
          </div>

          {requiresAddress && (
            <>
              <div className={`${style.profile_form__field} ${style.profile_form__full}`}>
                <label htmlFor="addressLine1">{t("Address line 1")}</label>
                <input
                  id="addressLine1"
                  name="addressLine1"
                  type="text"
                  autoComplete="address-line1"
                  value={form.addressLine1}
                  onChange={handleInputChange("addressLine1")}
                  className={style.profile_form__input}
                  required
                />
                <small className={style.profile_hint}>{t("Receivers need an address so buddies know where to deliver.")}</small>
                {fieldErrors.addressLine1 && <small className={style.profile_error}>{fieldErrors.addressLine1}</small>}
              </div>

              <div className={`${style.profile_form__field} ${style.profile_form__full}`}>
                <label htmlFor="addressLine2">{t("Address line 2")}</label>
                <input
                  id="addressLine2"
                  name="addressLine2"
                  type="text"
                  autoComplete="address-line2"
                  placeholder={t("Apartment, suite, etc. (optional)")}
                  value={form.addressLine2}
                  onChange={handleInputChange("addressLine2")}
                  className={style.profile_form__input}
                />
              </div>

              <div className={style.profile_form__field}>
                <label htmlFor="city">{t("City")}</label>
                <input
                  id="city"
                  name="city"
                  type="text"
                  autoComplete="address-level2"
                  value={form.city}
                  onChange={handleInputChange("city")}
                  className={style.profile_form__input}
                  required
                />
                {fieldErrors.city && <small className={style.profile_error}>{fieldErrors.city}</small>}
              </div>

              <div className={style.profile_form__field}>
                <label htmlFor="province">{t("Province")}</label>
                <input
                  id="province"
                  name="province"
                  type="text"
                  autoComplete="address-level1"
                  value={form.province}
                  onChange={handleInputChange("province")}
                  className={style.profile_form__input}
                  required
                />
                {fieldErrors.province && <small className={style.profile_error}>{fieldErrors.province}</small>}
              </div>

              <div className={style.profile_form__field}>
                <label htmlFor="postalCode">{t("Postal code")}</label>
                <input
                  id="postalCode"
                  name="postalCode"
                  type="text"
                  autoComplete="postal-code"
                  value={form.postalCode}
                  onChange={handleInputChange("postalCode")}
                  className={style.profile_form__input}
                  required
                />
                {fieldErrors.postalCode && <small className={style.profile_error}>{fieldErrors.postalCode}</small>}
              </div>
            </>
          )}

          <div className={style.profile_form__field}>
            <label htmlFor="townModelId">{t("Home base")}</label>
            <select
              id="townModelId"
              name="townModelId"
              value={form.townModelId}
              onChange={handleInputChange("townModelId")}
              className={style.profile_form__select}
              disabled={towns.length === 0 || loading}
            >
              <option value={0} disabled>
                {t("Select a town")}
              </option>
              {towns.map((town) => (
                <option key={town.id} value={town.id}>
                  {town.name}
                </option>
              ))}
            </select>
            {fieldErrors.townModelId && <small className={style.profile_error}>{fieldErrors.townModelId}</small>}
          </div>

          <div className={`${style.profile_form__actions} ${style.profile_form__full}`}>
            <AccentButton type="submit" disabled={saving || loading || !canSubmit} fullWidth>
              {saving ? t("Saving...") : t("Save profile")}
            </AccentButton>
          </div>
        </form>

        <div className={style.profile_status} role="status" aria-live="polite">
          {loading && <span>{t("Loading profile...")}</span>}
          {!loading && status && <span>{status}</span>}
          {!loading && error && <span className={style.profile_error}>{error}</span>}
        </div>
      </motion.div>
    </div>
  );
};

export default ProfilePage;
