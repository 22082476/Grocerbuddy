'use client';

import { useState } from "react";
import { motion } from "framer-motion";
import { useGrocerBuddyContext } from "@/contexts/GrocerBuddyContext/GrocerBuddyContext";
import { SupplierFormData } from "@/contexts/GrocerBuddyContext/GrocerBuddyInterfaces";
import { useSession } from "@/contexts/SessionContext";
import HeaderHomeButton from "@/components/homeButton/HomeButton";
import style from "./deliver.module.css";

const DeliverPage: React.FC = () => {
  const session = useSession();
  const { allTowns, supplierFormData, updateSupplierFormData, submitSupplierForm } = useGrocerBuddyContext();
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  const submitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const success = await submitSupplierForm();
      if (success) {
        setFormSubmitted(true);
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
      <HeaderHomeButton />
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

        {!formSubmitted && (
          <form className={style.form_grid} onSubmit={submitForm}>
            <div className={style.form_field}>
              <label className={style.form_label}>Name</label>
              <input
                className={style.form_input}
                type="text"
                value={supplierFormData?.name || ""}
                onChange={handleChange}
                name="name"
                placeholder="Bart de Vries"
                required
              />
            </div>

            <div className={style.form_field}>
              <label className={style.form_label}>Email</label>
              <input
                className={style.form_input}
                type="email"
                value={supplierFormData?.email || ""}
                onChange={handleChange}
                name="email"
                placeholder="bartdevries@outlook.com"
                required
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

            <div className={style.form_field}>
              <label className={style.form_label}>Shopping date</label>
              <input
                className={style.form_input}
                type="date"
                value={
                  supplierFormData?.shoppingDate ? supplierFormData.shoppingDate.toISOString().split("T")[0] : ""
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
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};


export default DeliverPage;
