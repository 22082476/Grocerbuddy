"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { useGrocerBuddyContext } from "@/contexts/GrocerBuddyContext/GrocerBuddyContext";
import { useSession } from "@/contexts/SessionContext";
import HeaderHomeButton from "@/components/homeButton/HomeButton";
import style from "./order.module.css";

export type ProductCategory = "Small" | "Medium" | "Large";

export interface SelectedProduct {
  id: number;
  name: string;
  category: ProductCategory;
  quantity: number;
}

const OrderPage: React.FC = () => {
  const { t } = useTranslation();
  const session = useSession();
  const { allTowns } = useGrocerBuddyContext();
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedProducts, setSelectedProducts] = useState<SelectedProduct[]>([]);
  const [selectedTownId, setSelectedTownId] = useState<number | null>(null);

  // Set default town when allTowns loads
  useEffect(() => {
    if (allTowns.length > 0 && !selectedTownId) {
      setSelectedTownId(allTowns[0].id);
    }
  }, [allTowns, selectedTownId]);

  const addProduct = () => {
    setSelectedProducts([
      ...selectedProducts,
      { id: Date.now(), name: "", quantity: 1, category: "Small" },
    ]);
  };

  const updateProduct = (id: number, field: keyof SelectedProduct, value: string | number) => {
    setSelectedProducts(
      selectedProducts.map((p) => (p.id === id ? { ...p, [field]: value } : p))
    );
  };

  const removeProduct = (id: number) => {
    setSelectedProducts(selectedProducts.filter((p) => p.id !== id));
  };

  // -------- SUBMIT ORDER --------
  const submitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!session?.id) {
      setError(t("User is not logged in."));
      return;
    }

    if (!selectedProducts.length) {
      setError(t("Please add at least one product."));
      return;
    }

    if (!selectedTownId) {
      setError(t("Please select a town."));
      return;
    }

    // Maak de payload op basis van CreateOrderDto
    const orderPayload = {
      RequesterId: session.id,
      TownId: selectedTownId,
      Products: selectedProducts.map((p) => ({
        Name: p.name,
        Category: p.category,
        Quantity: p.quantity,
      })),
    };

    try {
      const res = await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderPayload),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text);
      }

      setFormSubmitted(true);
    } catch (err: any) {
      console.error("Submit error:", err);
      setError(err.message || t("Failed to submit order."));
    }
  };

  return (
    <motion.div
      className={style.form_page}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
    >
      <HeaderHomeButton href="/requester" label={t("Back to dashboard")} />

      <motion.div
        className={style.form_card}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, delay: 0.05 }}
      >
        <div className={style.form_card__header}>
          <h1 className={style.form_card__title}>{t("Request Groceries")}</h1>
          <span className={style.form_card__subtitle}>
            {t("Add the products you want and submit your request.")}
          </span>
        </div>

        {!formSubmitted && (
          <form onSubmit={submitForm} className={style.form_grid}>
            <div className={style.form_field}>
              <label htmlFor="selectTown">{t("Select a town")}:</label>
              <select
                id="selectTown"
                value={selectedTownId ?? ""}
                onChange={(e) => setSelectedTownId(Number(e.target.value))}
                className={style.form_select}
                required
              >
                {allTowns.map((town) => (
                  <option key={town.id} value={town.id}>
                    {town.name}
                  </option>
                ))}
              </select>
            </div>

            <div className={`${style.form_field} ${style.form_action_row}`}>
              <button
                type="button"
                className={`${style.form_submit_button} ${style.add_product_button}`}
                onClick={addProduct}
              >
                + {t("Add product")}
              </button>
            </div>

            {selectedProducts.length > 0 && (
              <div className={`${style.form_field} ${style.form_field__full}`}>
                <div className={style.products_grid}>
                  {selectedProducts.map((p) => (
                    <div key={p.id} className={style.product_card}>
                      <div className={style.product_card_fields}>
                        <input
                          type="text"
                          placeholder={t("Product name")}
                          value={p.name}
                          onChange={(e) => updateProduct(p.id, "name", e.target.value)}
                          className={style.form_input}
                          required
                          aria-label={t("Product name")}
                        />
                        <input
                          type="number"
                          min={1}
                          value={p.quantity}
                          onChange={(e) => updateProduct(p.id, "quantity", Number(e.target.value))}
                          className={style.form_input}
                          style={{ maxWidth: 80 }}
                          aria-label={t("Quantity")}
                        />
                        <select
                          value={p.category}
                          onChange={(e) => updateProduct(p.id, "category", e.target.value as ProductCategory)}
                          className={style.form_select}
                          style={{ maxWidth: 120 }}
                          aria-label={t("Category")}
                        >
                          <option value="Small">{t("Small")}</option>
                          <option value="Medium">{t("Medium")}</option>
                          <option value="Large">{t("Large")}</option>
                        </select>
                        <button type="button" className={style.form_submit_button} onClick={() => removeProduct(p.id)}>
                          {t("Remove")}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className={style.form_actions}>
              <button className={style.form_submit_button} type="submit">
                {t("Submit order")}
              </button>
              {error && <div className={style["form_status--error"]}>{error}</div>}
            </div>
          </form>
        )}

        {formSubmitted && (
          <div className={`${style.form_field} ${style.form_field__full}`}>
            <span className={`${style.form_status} ${style["form_status--success"]}`}>
              {t("Order submitted successfully! We'll be in touch soon.")}
            </span>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};

export default OrderPage;
