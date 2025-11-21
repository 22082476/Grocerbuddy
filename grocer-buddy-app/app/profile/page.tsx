'use client';

import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import HeaderHomeButton from "@/components/homeButton/HomeButton";
import AccentButton from "@/components/accentButton";
import { buildApiUrl } from "@/config/api";
import {
  fetchUserProfile,
  updateUserProfile,
  UpdateUserProfilePayload,
  UserProfileDto,
  fetchUserById,
} from "@/services/userApi";
import style from "./profile.module.css";

type TownOption = {
  id: number;
  name: string;
};

type ProfileForm = {
  displayName: string;
  profilePhotoUrl: string;
  townModelId: number;
  searchRadiusKm: number;
  preferredCapacity: number;
};

const DEFAULT_USER_ID = 1;

const buildDefaultForm = (townId?: number): ProfileForm => ({
  displayName: "",
  profilePhotoUrl: "",
  townModelId: townId ?? 0,
  searchRadiusKm: 10,
  preferredCapacity: 1,
});

const ProfilePage: React.FC = () => {
  const [towns, setTowns] = useState<TownOption[]>([]);
  const [form, setForm] = useState<ProfileForm>(() => buildDefaultForm());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadTowns = async (): Promise<TownOption[]> => {
    const response = await fetch(buildApiUrl("/api/TownModel"), {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });

    if (!response.ok) {
      throw new Error("Failed to load towns.");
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
      setError(null);
      try {
        const [townList, profile, user] = await Promise.all([
          loadTowns(),
          fetchUserProfile(DEFAULT_USER_ID),
          fetchUserById(DEFAULT_USER_ID),
        ]);
        const fallbackTownId = profile?.townModelId ?? townList[0]?.id ?? 0;

        setTowns(townList);
        const derivedName = profile?.displayName?.trim() || `${user.firstName} ${user.lastName}`.trim() || "User";
        setForm({
          displayName: derivedName,
          profilePhotoUrl: profile?.profilePhotoUrl ?? "",
          townModelId: fallbackTownId,
          searchRadiusKm: profile?.searchRadiusKm ?? 10,
          preferredCapacity: profile?.preferredCapacity ?? 1,
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load profile.");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const canSubmit = useMemo(() => {
    const nameValid = form.displayName.trim().length > 0;
    const hasTown = form.townModelId > 0;
    const radiusValid = form.searchRadiusKm >= 1 && form.searchRadiusKm <= 50;
    const capacityValid = form.preferredCapacity >= 1;
    return nameValid && hasTown && radiusValid && capacityValid;
  }, [form]);

  const handleInputChange =
    (field: keyof ProfileForm) => (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const value = event.target.value;
      const numericFields: Array<keyof ProfileForm> = ["searchRadiusKm", "preferredCapacity", "townModelId"];
      setForm((prev) => ({
        ...prev,
        [field]: numericFields.includes(field) ? Number(value) : value,
      }));
    };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setStatus(null);
    setError(null);

    try {
      const payload: UpdateUserProfilePayload = {
        displayName: form.displayName.trim(),
        profilePhotoUrl: form.profilePhotoUrl.trim() || null,
        townModelId: form.townModelId,
        searchRadiusKm: form.searchRadiusKm,
        preferredCapacity: form.preferredCapacity,
      };

      const response: UserProfileDto = await updateUserProfile(DEFAULT_USER_ID, payload);
      setStatus("Profile saved.");
      const persistedName = response.displayName?.trim() || "User";
      setForm({
        displayName: persistedName,
        profilePhotoUrl: response.profilePhotoUrl ?? "",
        townModelId: response.townModelId,
        searchRadiusKm: response.searchRadiusKm,
        preferredCapacity: response.preferredCapacity,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={style.profile_page}>
      <HeaderHomeButton />
      <motion.div
        className={style.profile_shell}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        <div className={style.profile_header}>
          <div className={style.profile_header__copy}>
            <span className={style.profile_kicker}>Account</span>
            <h1>Edit your GrocerBuddy profile</h1>
            <p>Update your details so we can match you with the right neighbors.</p>
          </div>
        </div>

        <form className={style.profile_form} onSubmit={handleSubmit}>
          <div className={style.profile_form__field}>
            <label htmlFor="displayName">Display name</label>
            <input
              id="displayName"
              name="displayName"
              type="text"
              value={form.displayName}
              onChange={handleInputChange("displayName")}
              className={style.profile_form__input}
              required
            />
            <small className={style.profile_hint}>Shown to other users. Keep it friendly.</small>
          </div>

          <div className={`${style.profile_form__field} ${style.profile_form__full}`}>
            <label htmlFor="profilePhotoUrl">Profile photo URL</label>
            <input
              id="profilePhotoUrl"
              name="profilePhotoUrl"
              type="url"
              placeholder="https://example.com/avatar.png"
              value={form.profilePhotoUrl}
              onChange={handleInputChange("profilePhotoUrl")}
              className={style.profile_form__input}
            />
            <small className={style.profile_hint}>Optional. We&apos;ll use this on your deliveries and requests.</small>
          </div>

          <div className={style.profile_form__field}>
            <label htmlFor="townModelId">Home base</label>
            <select
              id="townModelId"
              name="townModelId"
              value={form.townModelId}
              onChange={handleInputChange("townModelId")}
              className={style.profile_form__select}
              disabled={towns.length === 0 || loading}
            >
              <option value={0} disabled>
                Select a town
              </option>
              {towns.map((town) => (
                <option key={town.id} value={town.id}>
                  {town.name}
                </option>
              ))}
            </select>
          </div>

          <div className={style.profile_form__field}>
            <label htmlFor="searchRadiusKm">Search radius (km)</label>
            <input
              id="searchRadiusKm"
              name="searchRadiusKm"
              type="number"
              min={1}
              max={50}
              value={form.searchRadiusKm}
              onChange={handleInputChange("searchRadiusKm")}
              className={style.profile_form__input}
              required
            />
          </div>

          <div className={style.profile_form__field}>
            <label htmlFor="preferredCapacity">Preferred capacity</label>
            <input
              id="preferredCapacity"
              name="preferredCapacity"
              type="number"
              min={1}
              value={form.preferredCapacity}
              onChange={handleInputChange("preferredCapacity")}
              className={style.profile_form__input}
              required
            />
          </div>

          <div className={`${style.profile_form__actions} ${style.profile_form__full}`}>
            <AccentButton type="submit" disabled={saving || loading || !canSubmit} fullWidth>
              {saving ? "Saving..." : "Save profile"}
            </AccentButton>
          </div>
        </form>

        <div className={style.profile_status} role="status" aria-live="polite">
          {loading && <span>Loading profile...</span>}
          {!loading && status && <span>{status}</span>}
          {!loading && error && <span className={style.profile_error}>{error}</span>}
        </div>
      </motion.div>
    </div>
  );
};

export default ProfilePage;
