"use client";
import { useState, useEffect } from "react";
import { useRouter } from 'next/navigation';
import { motion } from "framer-motion";
import { useSupplierContext } from "@/contexts/SupplierContext/SupplierContext";
import { SupplierFormData } from "@/contexts/SupplierContext/SupplierTypes";
import { ArrowLeft } from "lucide-react";
import { useSession } from "@/contexts/SessionContext";
import { AccentButton } from "@/components/accentButton";
import homeButtonStyles from "@/components/homeButton/homeButton.module.css";
import style from "./deliver.module.css";
import { buildApiUrl } from '@/config/api';

const TOWN_ENDPOINT = '/api/TownModel';

const DeliverPage: React.FC = () => {
  const session = useSession();
  const { allTowns, supplierFormData, updateSupplierFormData, submitSupplierForm } = useSupplierContext();
  const router = useRouter();
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [localTowns, setLocalTowns] = useState<Array<{id:number,name:string}>>([]);

  useEffect(() => {
    // Pre-fill town based on session data.
    if (session.profile?.townModelId && session.profile?.townModelId !== supplierFormData?.TownModelId) {
      const sessionTownId = session.profile.townModelId;
      const sessionTown = allTowns.find((town) => town.id === sessionTownId) || localTowns.find((t) => t.id === sessionTownId);

      const currentData = supplierFormData as SupplierFormData;
      if (sessionTown) {
        updateSupplierFormData({ ...currentData, TownModelId: sessionTownId });
      }
    }
  }, [session]);

  useEffect(() => {
    // Fetch raw towns and normalize locally so select options use correct ids regardless of backend key names
    const fetchLocalTowns = async () => {
      try {
        const res = await fetch(buildApiUrl(TOWN_ENDPOINT));
        if (!res.ok) return;
        const data = await res.json();
        const normalized = (data || []).map((town: any) => ({
          id: Number(town.id ?? town.townModelId ?? town.townId ?? 0) || 0,
          name: town.townName ?? town.name ?? town.displayName ?? "",
        })).filter((t: any) => t.id && t.name);
        console.debug('Local normalized towns:', normalized);
        setLocalTowns(normalized);
      } catch (err) {
        console.error('Failed to fetch local towns', err);
      }
    };

    fetchLocalTowns();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const currentData = supplierFormData as SupplierFormData;
    updateSupplierFormData({ ...currentData, [name]: value });
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const currentData = supplierFormData as SupplierFormData;

    const selectedDate = new Date(value);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate >= today) {
      updateSupplierFormData({ ...currentData, [name]: selectedDate });
    } else {
      alert("Please select a valid date that is today or in the future.");
    }
  };

  const handleTownChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    const townId = Number(val);
    const currentData = supplierFormData as SupplierFormData;

    if (!Number.isNaN(townId) && townId > 0) {
      updateSupplierFormData({ ...currentData, TownModelId: townId });
      return;
    }

    // Fallback: try to match by name
    const byName = localTowns.find((t) => t.name.toLowerCase() === val.toLowerCase());
    if (byName) {
      updateSupplierFormData({ ...currentData, TownModelId: byName.id });
    }
  };

  const handleTripCapacityChange = (e: React.ChangeEvent<HTMLInputElement>, type: "small" | "medium" | "large") => {
    const { name, value } = e.target;
    const currentData = supplierFormData as SupplierFormData;

    const numericValue = parseInt(value, 10);
    if (Number.isNaN(numericValue) || numericValue < 0) return;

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
      alert("Offset date cannot be in the past.");
      return false;
    }
    if (shoppingDate < today) {
      alert("Shopping date cannot be in the past.");
      return false;
    }
    if (offsetDate > shoppingDate) {
      alert("Offset date must be before or equal to the shopping date.");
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
      setError("User session not found. Please log in again.");
      return;
    }

    const capacitySum = (supplierForm?.Capacity.SmallCapacity || 0) +
      (supplierForm?.Capacity.MediumCapacity || 0) +
      (supplierForm?.Capacity.LargeCapacity || 0);

    if (capacitySum === 0) {
      setError("Please specify at least one item in trip capacity.");
      return;
    }
    if (!checkDateValidity()) {
      return;
    }
    try {
      const result: any = await submitSupplierForm(supplierForm as any);

      // submitSupplierForm historically returned boolean; newer versions returned { ok, message }.
      if (typeof result === 'boolean') {
        if (result) {
          setFormSubmitted(true);
          setTimeout(() => router.push('/supplier'), 1200);
        } else {
          setError('Something went wrong. Please try again.');
        }
      } else if (result && typeof result === 'object') {
        if (result.ok) {
          setFormSubmitted(true);
          setTimeout(() => router.push('/supplier'), 1200);
        } else {
          const msg = result.message || 'Something went wrong. Please try again.';
          setError(msg);
        }
      } else {
        setError('Something went wrong. Please try again.');
      }
    } catch (err) {
      console.error('Submit trip exception', err);
      setError('Something went wrong. Please try again.');
    }
  };

  return (
    <motion.div
      className={style.form_page}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
    >

      <nav className={homeButtonStyles.accent_button_wrapper} aria-label="Back to dashboard">
        <AccentButton href="/supplier" icon={<ArrowLeft />} aria-label="Back to dashboard">
          Back to dashboard
        </AccentButton>
      </nav>

      <motion.div
        className={style.form_card}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, delay: 0.05 }}
      >
        <div className={style.form_card__header}>
          <h1 className={style.form_card__title}>Offer a delivery</h1>
          <span className={style.form_card__subtitle}>
            Thanks {session.firstName || "there"}! Share your trip details so neighbors can send requests.
          </span>
        </div>

        {!formSubmitted && supplierFormData !== null && (
          <form className={style.form_grid} onSubmit={submitForm}>
            <div className={style.form_field}>
              <label className={style.form_label}>Display name</label>
              <input
                className={style.form_input}
                type="text"
                value={session.profile?.displayName || session.firstName || ""}
                name="name"
                required
                disabled={true}
              />
            </div>
            <div className={style.form_field}>
              <label className={style.form_label}>Town</label>
              <select
                className={style.form_select}
                value={supplierFormData?.TownModelId ?? ""}
                onChange={handleTownChange}
                name="selectedTown"
                required
              >
                <option value="">Select town</option>
                {localTowns.map((town) => (
                  <option key={town.id} value={town.id}>
                    {town.name}
                  </option>
                ))}
              </select>
            </div>

            <div className={style.form_field}>
              <label className={style.form_label}>Supermarket</label>
              <input
                className={style.form_input}
                type="text"
                value={supplierFormData?.Supermarket || ""}
                onChange={handleChange}
                name="Supermarket"
                placeholder="Albert Heijn"
                required
              />
            </div>

            <div className={style.form_field_capacity}>
              <label className={style.form_label}>Trip capacity</label>
              <div className={style.form_field_capacity_div}>
                <label className={style.form_label_small}>Small items:</label>
                <input
                  className={style.form_input}
                  type="number"
                  value={supplierFormData?.Capacity?.SmallCapacity || 0}
                  name="SmallCapacity"
                  required
                  onChange={(e) => handleTripCapacityChange(e, "small")}
                />
              </div>
              <div className={style.form_field_capacity_div}>
                <label className={style.form_label_small}>Medium items:</label>
                <input
                  className={style.form_input}
                  type="number"
                  value={supplierFormData?.Capacity?.MediumCapacity || 0}
                  name="MediumCapacity"
                  required
                  onChange={(e) => handleTripCapacityChange(e, "medium")}
                />
              </div>
              <div className={style.form_field_capacity_div}>
                <label className={style.form_label_small}>Large items:</label>
                <input
                  className={style.form_input}
                  type="number"
                  value={supplierFormData?.Capacity?.LargeCapacity || 0}
                  name="LargeCapacity"
                  required
                  onChange={(e) => handleTripCapacityChange(e, "large")}
                />
              </div>
            </div>

            <div className={style.form_field}>
              <label className={style.form_label}>Trip date closing offset</label>
              <input
                className={style.form_input}
                type="datetime-local"
                value={
                  supplierFormData?.TripOffsetDate ? supplierFormData.TripOffsetDate.toISOString().slice(0, 16) : ""
                }
                onChange={handleDateChange}
                name="TripOffsetDate"
                required
              />
            </div>

            <div className={style.form_field}>
              <label className={style.form_label}>Trip date</label>
              <input
                className={style.form_input}
                type="datetime-local"
                value={
                  supplierFormData?.TripStartDate ? supplierFormData.TripStartDate.toISOString().slice(0, 16) : ""
                }
                onChange={handleDateChange}
                name="TripStartDate"
                required
              />
            </div>

            <div className={style.form_actions}>
              <button className={style.form_submit_button} type="submit">
                Submit trip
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
              Trip registered! We'll notify nearby requests.
            </span>
            <div style={{ marginTop: 12 }}>
              <AccentButton href="/supplier">Back to supplier</AccentButton>
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};


export default DeliverPage;
