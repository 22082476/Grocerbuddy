'use client';

import { useState } from "react";
import { motion } from "framer-motion";
import { useGrocerBuddyContext } from "@/contexts/GrocerBuddyContext/GrocerBuddyContext";
import { RequesterFormData } from "@/contexts/GrocerBuddyContext/GrocerBuddyInterfaces";
import { useSession } from "@/contexts/SessionContext";
import HeaderHomeButton from "@/components/homeButton/HomeButton";
import style from "./order.module.css";

const OrderPage: React.FC = () => {
  const session = useSession();
  const { allTowns, requesterFormData, updateRequesterFormData, submitRequesterForm } = useGrocerBuddyContext();
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    const currentData = requesterFormData as RequesterFormData;
    updateRequesterFormData({ ...currentData, [name]: value });
  };

  const handleTownChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const townId = Number(e.target.value);
    if (Number.isNaN(townId)) return;
    const newTown = allTowns.find((town) => town.id === townId);
    const currentData = requesterFormData as RequesterFormData;
    if (newTown) {
      updateRequesterFormData({ ...currentData, selectedTown: newTown });
    }
  };

  const submitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const success = await submitRequesterForm();
      if (success) {
        setFormSubmitted(true);
      }
    } catch (err) {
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
          <h1 className={style.form_card__title}>Request groceries</h1>
          <span className={style.form_card__subtitle}>
            Hi {session.firstName || "there"}, share your request and we'll connect you with a nearby Buddy.
          </span>
        </div>

        {!formSubmitted && (
          <form className={style.form_grid} onSubmit={submitForm}>
            <div className={style.form_field}>
              <label className={style.form_label}>Name</label>
              <input
                className={style.form_input}
                type="text"
                value={requesterFormData?.name || ""}
                onChange={handleChange}
                name="name"
                placeholder="Bart de Vries"
                autoComplete="name"
                required
              />
            </div>

            <div className={style.form_field}>
              <label className={style.form_label}>Email</label>
              <input
                className={style.form_input}
                type="email"
                value={requesterFormData?.email || ""}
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
                value={requesterFormData?.selectedTown?.id?.toString() ?? ""}
                onChange={handleTownChange}
                name="selectedTown"
                required
              >
                {allTowns.map((town) => (
                  <option key={town.id} value={town.id.toString()}>
                    {town.name}
                  </option>
                ))}
              </select>
            </div>

            <div className={`${style.form_field} ${style.form_field__full}`}>
              <label className={style.form_label}>Shopping Requests</label>
              <textarea
                className={style.form_textarea}
                value={requesterFormData?.shoppingRequests || ""}
                onChange={handleChange}
                name="shoppingRequests"
                placeholder="tomatoes 1kg, milk 2L, bread whole wheat..."
                required
              />
            </div>

              <div className={style.form_actions}>
                <button className={style.form_submit_button} type="submit">
                  Submit request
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
              Form submitted successfully! We'll be in touch soon.
            </span>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};

export default OrderPage;
