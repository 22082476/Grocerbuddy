'use client';

import { useState, useEffect } from "react";
import { useRouter } from 'next/navigation';
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { useGrocerBuddyContext } from "@/contexts/GrocerBuddyContext/GrocerBuddyContext";
import { SupplierFormData } from "@/contexts/GrocerBuddyContext/GrocerBuddyInterfaces";
import { useSession } from "@/contexts/SessionContext";
import { AccentButton } from "@/components/accentButton";
import homeButtonStyles from "@/components/homeButton/homeButton.module.css";
import style from "./deliver.module.css";

const DeliverPage: React.FC = () => {
  const session = useSession();
  const { allTowns, supplierFormData, updateSupplierFormData, submitSupplierForm } = useGrocerBuddyContext();
  const router = useRouter();
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (session.profile?.townModelId && session.profile?.townModelId !== supplierFormData?.selectedTown?.id) {
      const sessionTownId = session.profile.townModelId;
      const sessionTown = allTowns.find((town) => town.id === sessionTownId);

      const currentData = supplierFormData as SupplierFormData;
      if (sessionTown) {
        updateSupplierFormData({ ...currentData, selectedTown: sessionTown });
      }
    }
  }, [session]);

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
    const townId = Number(e.target.value);
    if (Number.isNaN(townId)) return;
    const newTown = allTowns.find((town) => town.id === townId);
    const currentData = supplierFormData as SupplierFormData;
    if (newTown) {
      updateSupplierFormData({ ...currentData, selectedTown: newTown });
    }
  };

  const handleTripCapacityChange = (e: React.ChangeEvent<HTMLInputElement>, type: "small" | "medium" | "large") => {
    const { name, value } = e.target;
    const currentData = supplierFormData as SupplierFormData;

    const numericValue = parseInt(value, 10);
    if (Number.isNaN(numericValue) || numericValue < 0) return;

    const updatedCapacity = { ...currentData.tripCapacity };
    if (type === "small") {
      updatedCapacity.smallCapacity = numericValue;
    } else if (type === "medium") {
      updatedCapacity.mediumCapacity = numericValue;
    } else if (type === "large") {
      updatedCapacity.largeCapacity = numericValue;
    }

    updateSupplierFormData({ ...currentData, tripCapacity: updatedCapacity });
  }

  const checkDateValidity = (): boolean => {
    if (!supplierFormData) return false;

    const today = new Date();
    const offsetDate = supplierFormData.offsetDate;
    const shoppingDate = supplierFormData.shoppingDate;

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

    if (session && session.id){
      const currentData = supplierFormData as SupplierFormData;
      updateSupplierFormData({ ...currentData, supplierId: session.id });
    } else {
      setError("User session not found. Please log in again.");
      return;
    }

    const capacitySum = (supplierFormData?.tripCapacity.smallCapacity || 0) +
                        (supplierFormData?.tripCapacity.mediumCapacity || 0) +
                        (supplierFormData?.tripCapacity.largeCapacity || 0);

    if (capacitySum === 0) {
      setError("Please specify at least one item in trip capacity.");
      return;
    }
    if (!checkDateValidity()) {
      return;
    }
    try {
      const success = await submitSupplierForm();
      if (success) {
        setFormSubmitted(true);
        setTimeout(() => {
          router.push('/supplier');
        }, 1200);
      }
    } catch {
      setError("Something went wrong. Please try again.");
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
                value={supplierFormData?.selectedTown?.id ?? ""}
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
              <label className={style.form_label}>Supermarket</label>
              <input
                className={style.form_input}
                type="text"
                value={supplierFormData?.supermarket || ""}
                onChange={handleChange}
                name="supermarket"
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
                  value={supplierFormData?.tripCapacity?.smallCapacity || 0}
                  name="smallCapacity"
                  required
                  onChange={(e) => handleTripCapacityChange(e, "small")}
                />
              </div>
              <div className={style.form_field_capacity_div}>
                <label className={style.form_label_small}>Medium items:</label>
                <input
                  className={style.form_input}
                  type="number"
                  value={supplierFormData?.tripCapacity?.mediumCapacity || 0}
                  name="mediumCapacity"
                  required
                  onChange={(e) => handleTripCapacityChange(e, "medium")}
                />
              </div>
              <div className={style.form_field_capacity_div}>
                <label className={style.form_label_small}>Large items:</label>
                <input
                  className={style.form_input}
                  type="number"
                  value={supplierFormData?.tripCapacity?.largeCapacity || 0}
                  name="largeCapacity"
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
                  supplierFormData?.offsetDate ? supplierFormData.offsetDate.toISOString().slice(0, 16): ""
                }
                onChange={handleDateChange}
                name="offsetDate"
                required
              />
            </div>

            <div className={style.form_field}>
              <label className={style.form_label}>Trip date</label>
              <input
                className={style.form_input}
                type="datetime-local"
                value={
                  supplierFormData?.shoppingDate ? supplierFormData.shoppingDate.toISOString().slice(0, 16) : ""
                }
                onChange={handleDateChange}
                name="shoppingDate"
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
