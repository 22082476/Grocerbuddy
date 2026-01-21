'use client';
import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import DatePicker from "react-datepicker";
import { useSupplierContext } from "@/contexts/SupplierContext/SupplierContext";
import { SupplierFormData } from "@/contexts/SupplierContext/SupplierTypes";
import { ArrowLeft } from "lucide-react";
import { useSession } from "@/contexts/SessionContext";
import { AccentButton } from "@/components/accentButton";
import homeButtonStyles from "@/components/homeButton/homeButton.module.css";
import style from "./deliver.module.css";

const DeliverPage: React.FC = () => {
  const session = useSession();
  const { t } = useTranslation();
  const { allTowns, supplierFormData, updateSupplierFormData, submitSupplierForm } = useSupplierContext();
  const router = useRouter();
  const searchParams = useSearchParams();
  const townParam = searchParams.get("townId");
  const returnToParam = searchParams.get("returnTo");
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [offsetTouched, setOffsetTouched] = useState(false);
  const [capacityInputs, setCapacityInputs] = useState({
    SmallCapacity: String(supplierFormData?.Capacity?.SmallCapacity ?? 0),
    MediumCapacity: String(supplierFormData?.Capacity?.MediumCapacity ?? 0),
    LargeCapacity: String(supplierFormData?.Capacity?.LargeCapacity ?? 0),
  });
  const handleCapacityKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    const allowedKeys = [
      "Backspace",
      "Delete",
      "Tab",
      "ArrowLeft",
      "ArrowRight",
      "Home",
      "End",
    ];

    if (allowedKeys.includes(event.key)) return;
    if (/^\d$/.test(event.key)) return;
    event.preventDefault();
  };

  const handleCapacityPaste = (event: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = event.clipboardData.getData("text");
    if (!/^\d*$/.test(pasted)) {
      event.preventDefault();
    }
  };

  useEffect(() => {
    if (!allTowns.length || !supplierFormData) return;

    const currentData = supplierFormData as SupplierFormData;
    const parsedTownId = townParam ? Number(townParam) : 0;
    const townExists = parsedTownId > 0 && allTowns.some((town) => town.id === parsedTownId);

    if (townExists && currentData.TownModelId !== parsedTownId) {
      updateSupplierFormData({ ...currentData, TownModelId: parsedTownId });
      return;
    }

    if (session.profile?.townModelId && session.profile?.townModelId !== currentData.TownModelId) {
      const sessionTown = allTowns.find((town) => town.id === session.profile?.townModelId);
      if (sessionTown) {
        updateSupplierFormData({ ...currentData, TownModelId: session.profile.townModelId });
        return;
      }
    }

    if (currentData.TownModelId && currentData.TownModelId !== 0) return;

    const madridTown = allTowns.find((town) => town.name?.trim().toLowerCase() === "madrid");
    const fallbackTownId = madridTown?.id ?? allTowns[0]?.id;
    if (!fallbackTownId) return;
    updateSupplierFormData({
      ...currentData,
      TownModelId: fallbackTownId,
    });
  }, [allTowns, supplierFormData, session.profile?.townModelId, townParam, updateSupplierFormData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const currentData = supplierFormData as SupplierFormData;
    updateSupplierFormData({ ...currentData, [name]: value });
  };

  const handleDateSelect = (field: "TripOffsetDate" | "TripStartDate") => (date: Date | null) => {
    if (!date) return;
    const currentData = supplierFormData as SupplierFormData;

    if (field === "TripOffsetDate") {
      setOffsetTouched(true);
      updateSupplierFormData({ ...currentData, TripOffsetDate: date });
      return;
    }

    if (!offsetTouched) {
      const derivedOffset = new Date(date.getTime() - 60 * 60 * 1000);
      const now = new Date();
      const safeOffset = derivedOffset < now ? now : derivedOffset;
      updateSupplierFormData({
        ...currentData,
        TripStartDate: date,
        TripOffsetDate: safeOffset,
      });
      return;
    }

    updateSupplierFormData({ ...currentData, TripStartDate: date });
  };

  const handleTownChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const townId = Number(e.target.value);
    if (Number.isNaN(townId)) return;
    const newTown = allTowns.find((town) => town.id === townId);
    const currentData = supplierFormData as SupplierFormData;
    if (newTown) {
      updateSupplierFormData({ ...currentData, TownModelId: townId });
    }
  };

  const handleTripCapacityChange = (e: React.ChangeEvent<HTMLInputElement>, type: "small" | "medium" | "large") => {
    const { value } = e.target;
    const currentData = supplierFormData as SupplierFormData;
    const capacityKey =
      type === "small"
        ? "SmallCapacity"
        : type === "medium"
          ? "MediumCapacity"
          : "LargeCapacity";

    if (!/^\d*$/.test(value)) return;

    setCapacityInputs((prev) => ({
      ...prev,
      [capacityKey]: value,
    }));

    if (value === "") {
      updateSupplierFormData({
        ...currentData,
        Capacity: {
          ...currentData.Capacity,
          [capacityKey]: 0,
        },
      });
      return;
    }

    const numericValue = Number(value);
    if (!Number.isFinite(numericValue) || !Number.isInteger(numericValue) || numericValue < 0) return;

    const updatedCapacity = { ...currentData.Capacity };
    if (type === "small") {
      updatedCapacity.SmallCapacity = numericValue;
    } else if (type === "medium") {
      updatedCapacity.MediumCapacity = numericValue;
    } else if (type === "large") {
      updatedCapacity.LargeCapacity = numericValue;
    }

    updateSupplierFormData({ ...currentData, Capacity: updatedCapacity });
  }

  const checkDateValidity = (): boolean => {
    if (!supplierFormData) return false;

    const today = new Date();
    const offsetDate = supplierFormData.TripOffsetDate;
    const shoppingDate = supplierFormData.TripStartDate;

    if (offsetDate < today) {
      alert(t("Offset date cannot be in the past."));
      return false;
    }
    if (shoppingDate < today) {
      alert(t("Shopping date cannot be in the past."));
      return false;
    }
    if (offsetDate > shoppingDate) {
      alert(t("Offset date must be before or equal to the shopping date."));
      return false;
    }

    return true;
  };

  const submitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const supplierForm = supplierFormData as SupplierFormData;

    if (session && session.id) {
      supplierForm.SupplierId = session.id;
    } else {
      setError(t("User session not found. Please log in again."));
      return;
    }

    const capacitySum = (supplierForm?.Capacity.SmallCapacity || 0) +
      (supplierForm?.Capacity.MediumCapacity || 0) +
      (supplierForm?.Capacity.LargeCapacity || 0);

    if (capacitySum === 0) {
      setError(t("Please specify at least one item in trip capacity."));
      return;
    }
    if (!checkDateValidity()) {
      return;
    }
    try {
      const success = await submitSupplierForm(supplierForm);
      if (success) {
        setFormSubmitted(true);
        setTimeout(() => {
          const safeReturnTo =
            returnToParam && returnToParam.startsWith("/") && !returnToParam.startsWith("//")
              ? returnToParam
              : "/supplier";
          router.push(safeReturnTo);
        }, 1200);
      }
    } catch {
      setError(t("Something went wrong. Please try again."));
    }
  };

  return (
    <motion.div
      className={style.form_page}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
    >

      <nav className={homeButtonStyles.accent_button_wrapper} aria-label={t("Back to dashboard")}>
        <AccentButton href="/supplier" icon={<ArrowLeft />} aria-label={t("Back to dashboard")}>
          {t("Back to dashboard")}
        </AccentButton>
      </nav>

      <motion.div
        className={style.form_card}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, delay: 0.05 }}
      >
        <div className={style.form_card__header}>
          <h1 className={style.form_card__title}>{t("Post a trip")}</h1>
          <span className={style.form_card__subtitle}>
            {t("Thanks {{name}}! Share your trip details so neighbors can send requests.", {
              name: session.firstName || t("there"),
            })}
          </span>
        </div>

        {!formSubmitted && supplierFormData !== null && (
          <form className={style.form_grid} onSubmit={submitForm}>
            <div className={style.form_field}>
              <label htmlFor="displayName" className={style.form_label}>{t("Display name")}</label>
              <input
                id="displayName"
                className={style.form_input}
                type="text"
                value={session.profile?.displayName || session.firstName || ""}
                name="name"
                required
                disabled={true}
              />
            </div>
            <div className={style.form_field}>
              <label htmlFor="selectedTown" className={style.form_label}>{t("Town")}</label>
              <select
                id="selectedTown"
                className={style.form_select}
                value={supplierFormData?.TownModelId ?? ""}
                onChange={handleTownChange}
                name="selectedTown"
                required
              >
                {allTowns.map((town) => (
                  <option key={town.id} value={town.id}>
                    {town.name}
                  </option>
                ))}
              </select>
            </div>

            <div className={style.form_field}>
              <label htmlFor="supermarket" className={style.form_label}>{t("Supermarket")}</label>
              <input
                id="supermarket"
                className={style.form_input}
                type="text"
                value={supplierFormData?.Supermarket || ""}
                onChange={handleChange}
                name="Supermarket"
                placeholder="Albert Heijn"
                required
              />
            </div>

            <div className={`${style.form_field_capacity} ${style.form_field__full}`}>
              <label id="capacityLabel" className={style.form_label}>{t("Trip Capacity")}</label>
              <div className={style.form_field_capacity_div}>
                <label htmlFor="smallCapacity" className={style.form_label_small}>{t("Small items")}:</label>
                <input
                  id="smallCapacity"
                  className={style.form_input}
                  type="number"
                  value={capacityInputs.SmallCapacity}
                  name="SmallCapacity"
                  min={0}
                  step={1}
                  inputMode="numeric"
                  pattern="\d*"
                  onKeyDown={handleCapacityKeyDown}
                  onPaste={handleCapacityPaste}
                  onChange={(e) => handleTripCapacityChange(e, "small")}
                  aria-labelledby="capacityLabel"
                />
              </div>
              <div className={style.form_field_capacity_div}>
                <label htmlFor="mediumCapacity" className={style.form_label_small}>{t("Medium items")}:</label>
                <input
                  id="mediumCapacity"
                  className={style.form_input}
                  type="number"
                  value={capacityInputs.MediumCapacity}
                  name="MediumCapacity"
                  min={0}
                  step={1}
                  inputMode="numeric"
                  pattern="\d*"
                  onKeyDown={handleCapacityKeyDown}
                  onPaste={handleCapacityPaste}
                  onChange={(e) => handleTripCapacityChange(e, "medium")}
                  aria-labelledby="capacityLabel"
                />
              </div>
              <div className={style.form_field_capacity_div}>
                <label htmlFor="largeCapacity" className={style.form_label_small}>{t("Large items")}:</label>
                <input
                  id="largeCapacity"
                  className={style.form_input}
                  type="number"
                  value={capacityInputs.LargeCapacity}
                  name="LargeCapacity"
                  min={0}
                  step={1}
                  inputMode="numeric"
                  pattern="\d*"
                  onKeyDown={handleCapacityKeyDown}
                  onPaste={handleCapacityPaste}
                  onChange={(e) => handleTripCapacityChange(e, "large")}
                  aria-labelledby="capacityLabel"
                />
              </div>
            </div>

            <div className={style.form_field}>
              <label htmlFor="cutoffTime" className={style.form_label}>{t("Order cutoff time")}</label>
              <p className={style.form_hint}>
                {t("Set the latest time neighbors can add items to your trip.")}
              </p>
              <div className={style.datepicker_field}>
                <DatePicker
                  id="cutoffTime"
                  selected={supplierFormData?.TripOffsetDate ?? null}
                  onChange={handleDateSelect("TripOffsetDate")}
                  showTimeSelect
                  timeIntervals={15}
                  dateFormat="Pp"
                  minDate={new Date()}
                  className={style.form_input}
                  wrapperClassName={style.datepicker_wrapper}
                  calendarClassName={style.datepicker_calendar}
                  popperClassName={style.datepicker_popper}
                  required
                />
              </div>
            </div>

            <div className={style.form_field}>
              <label htmlFor="tripDate" className={style.form_label}>{t("Trip date")}</label>
              <p className={style.form_hint}>{t("Choose when you plan to go shopping.")}</p>
              <div className={style.datepicker_field}>
                <DatePicker
                  id="tripDate"
                  selected={supplierFormData?.TripStartDate ?? null}
                  onChange={handleDateSelect("TripStartDate")}
                  showTimeSelect
                  timeIntervals={15}
                  dateFormat="Pp"
                  minDate={supplierFormData?.TripOffsetDate ?? new Date()}
                  className={style.form_input}
                  wrapperClassName={style.datepicker_wrapper}
                  calendarClassName={style.datepicker_calendar}
                  popperClassName={style.datepicker_popper}
                  required
                />
              </div>
            </div>

            <div className={style.form_actions}>
              <button className={style.form_submit_button} type="submit">
                {t("Submit trip")}
              </button>
              <div className={style.form_status}>
                {error && <span className={style["form_status--error"]}>{error}</span>}
              </div>
            </div>
          </form>
        )}

        {formSubmitted && (
          <div className={`${style.form_field} ${style.form_field__full}`}>
            <span className={`${style.form_status} ${style["form_status--success"]}`}>
              {t("Trip registered! We'll notify nearby requests.")}
            </span>
            <div style={{ marginTop: 12 }}>
              <AccentButton href="/supplier">{t("Back to supplier")}</AccentButton>
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};


export default DeliverPage;
