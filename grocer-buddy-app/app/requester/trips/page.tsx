'use client';

import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarClock, MapPin, Users } from "lucide-react";
import { useSession } from "@/contexts/SessionContext";
import { AccentButton } from "@/components/accentButton";
import HeaderHomeButton from "@/components/homeButton/HomeButton";
import { buildApiUrl } from "@/config/api";
import style from "./trips.module.css";

type TripCard = {
  id: number;
  buddy: string;
  town: string;
  departure: string;
  remaining: {
    small: number;
    medium: number;
    large: number;
  };
};

type RequesterOrderProduct = {
  id: number;
  name: string;
  description?: string | null;
  category: "Small" | "Medium" | "Large";
  quantity: number;
};

type RequesterOrder = {
  orderId: number;
  status: "Pending" | "Accepted" | "Declined";
  tripId?: number | null;
  products: RequesterOrderProduct[];
};

const TripsPage = () => {
  const { t, i18n } = useTranslation();
  const session = useSession();
  const [townFilter, setTownFilter] = useState<string>("");
  const [successTripId, setSuccessTripId] = useState<number | null>(null);
  const [trips, setTrips] = useState<TripCard[]>([]);
  const [requesterOrders, setRequesterOrders] = useState<RequesterOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTripId, setSelectedTripId] = useState<number | null>(null);
  const [products, setProducts] = useState<
    {
      id: string;
      name: string;
      description: string;
      category: "Small" | "Medium" | "Large";
      quantity: number;
      quantityInput: string;
      expanded: boolean;
    }[]
  >([]);
  const [pendingOrderId, setPendingOrderId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedTripId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeModal();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedTripId]);

  const loadOrders = useCallback(async () => {
    if (!session?.id) return;
    try {
      const response = await fetch(buildApiUrl(`/api/Order/requester/${session.id}`));
      if (!response.ok) {
        throw new Error(t("Failed to load orders."));
      }
      const data = await response.json();
      setRequesterOrders(data as RequesterOrder[]);
    } catch {
    }
  }, [session?.id, t]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(buildApiUrl("/api/Trip"));
        if (!response.ok) {
          throw new Error(t("Failed to load trips."));
        }
        const data = await response.json();
        const mapped: TripCard[] = (data as any[]).map((trip) => ({
          id: trip.id ?? trip.Id ?? 0,
          buddy: trip.buddyName ?? trip.buddy ?? "",
          town: trip.location ?? trip.town ?? "",
          departure: trip.departureUtc ?? trip.departure ?? "",
          remaining: {
            small: trip.remainingSmall ?? trip.remaining?.small ?? 0,
            medium: trip.remainingMedium ?? trip.remaining?.medium ?? 0,
            large: trip.remainingLarge ?? trip.remaining?.large ?? 0,
          },
        }));
        setTrips(mapped);
      } catch (err) {
        setError(err instanceof Error ? err.message : t("Unable to load trips."));
        setTrips([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [t]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const dateFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat(i18n.language || "en-GB", {
        weekday: "short",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: "UTC",
      }),
    [i18n.language]
  );

  const formatDate = (iso: string) => dateFormatter.format(new Date(iso));

  const uniqueTowns = useMemo(() => Array.from(new Set(trips.map((t) => t.town))), [trips]);

  const filteredTrips = useMemo(() => {
    return trips
      .filter((trip) => !townFilter || trip.town === townFilter)
      .sort((a, b) => new Date(a.departure).getTime() - new Date(b.departure).getTime());
  }, [townFilter, trips]);

  const dashboardHref = session.role === "Supplier" ? "/supplier" : "/requester";
  const dashboardLabel = t("Back to dashboard");

  const selectedTrip = selectedTripId ? trips.find((t) => t.id === selectedTripId) ?? null : null;
  const selectedOrder = useMemo(() => {
    if (!selectedTripId) return null;
    const ordersForTrip = requesterOrders.filter((order) => order.tripId === selectedTripId);
    if (ordersForTrip.length === 0) return null;
    return ordersForTrip.sort((a, b) => b.orderId - a.orderId)[0];
  }, [requesterOrders, selectedTripId]);
  const isOrderLocked = selectedOrder?.status === "Accepted";

  const computeTotals = (list: typeof products) =>
    list.reduce(
      (acc, p) => {
        acc[p.category.toLowerCase() as "small" | "medium" | "large"] += p.quantity;
        return acc;
      },
      { small: 0, medium: 0, large: 0 }
    );

  const usedTotals = computeTotals(products);

  const remainingTotals =
    selectedTrip?.remaining
      ? {
        small: Math.max(0, selectedTrip.remaining.small - usedTotals.small),
        medium: Math.max(0, selectedTrip.remaining.medium - usedTotals.medium),
        large: Math.max(0, selectedTrip.remaining.large - usedTotals.large),
      }
      : { small: 0, medium: 0, large: 0 };

  const openModal = (tripId: number) => {
    setSelectedTripId(tripId);
    setProducts([]);
    setFormError(null);
    setPendingOrderId(null);
    loadOrders();

    const loadPending = async () => {
      try {
        const response = await fetch(buildApiUrl(`/api/Trip/${tripId}/pending?requesterId=${session.id}`));
        if (response.status === 204) {
          return;
        }
        if (!response.ok) {
          return;
        }
        const data = await response.json();
        setPendingOrderId(data.orderId ?? data.OrderId ?? null);
        const mapped = (data.products ?? data.Products ?? []).map((p: any) => ({
          id: (p.id ?? crypto.randomUUID()).toString(),
          name: p.name ?? "",
          description: p.description ?? "",
          category: (p.category ?? p.Category ?? "Small") as "Small" | "Medium" | "Large",
          quantity: p.quantity ?? 1,
          quantityInput: (p.quantity ?? 1).toString(),
          expanded: false,
        }));
        setProducts(mapped);
      } catch {
      }
    };

    loadPending();
  };

  const closeModal = () => {
    setSelectedTripId(null);
    setProducts([]);
    setFormError(null);
  };

  const addProduct = () => {
    if (isOrderLocked) {
      setFormError(t("This order is already accepted and cannot be edited."));
      return;
    }
    setProducts((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        name: "",
        description: "",
        category: "Small",
        quantity: 1,
        quantityInput: "1",
        expanded: true,
      },
    ]);
    setFormError(null);
  };

  const validateTotals = (list: typeof products) => {
    if (!selectedTrip) return null;
    const totals = computeTotals(list);
    if (
      totals.small > selectedTrip.remaining.small ||
      totals.medium > selectedTrip.remaining.medium ||
      totals.large > selectedTrip.remaining.large
    ) {
      return t("Requested quantities exceed this Buddy's capacity.");
    }
    return null;
  };

  const updateProduct = (
    id: string,
    field: "name" | "description" | "quantity" | "category" | "expanded",
    value: string | number | boolean
  ) => {
    if (isOrderLocked) {
      setFormError(t("This order is already accepted and cannot be edited."));
      return;
    }
    let nextProducts: typeof products = products;

    setProducts((prev) => {
      const updated = prev.map((p) => {
        if (p.id !== id) return p;
        if (field === "quantity") {
          const raw = String(value);
          const parsed = parseInt(raw, 10);
          if (!Number.isFinite(parsed) || parsed <= 0) {
            return { ...p, quantityInput: raw };
          }
          return { ...p, quantity: parsed, quantityInput: raw };
        }
        if (field === "category") {
          const newCategory = (value as string) as "Small" | "Medium" | "Large";
          return { ...p, category: newCategory };
        }
        if (field === "expanded") {
          return { ...p, expanded: Boolean(value) };
        }
        return { ...p, [field]: value };
      });
      nextProducts = updated;
      return updated;
    });

    const validationMessage = validateTotals(nextProducts);
    setFormError(validationMessage);
  };

  const syncPendingOrder = async (nextProducts: typeof products) => {
    if (!selectedTrip || pendingOrderId === null) return;

    try {
      const response = await fetch(buildApiUrl(`/api/Trip/${selectedTrip.id}/pending`), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          RequesterId: session.id,
          Products: nextProducts.map((p) => ({
            Name: p.name.trim(),
            Description: p.description.trim(),
            Category: p.category,
            Quantity: Math.max(1, p.quantity),
          })),
        }),
      });

      if (response.status === 204) {
        setPendingOrderId(null);
        return;
      }

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Failed to save changes.");
      }

      const data = await response.json();
      setPendingOrderId(data.orderId ?? data.OrderId ?? pendingOrderId);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : t("Unable to save changes."));
    }
  };

  const removeProduct = async (id: string) => {
    if (isOrderLocked) {
      setFormError(t("This order is already accepted and cannot be edited."));
      return;
    }
    const next = products.filter((p) => p.id !== id);
    setProducts(next);
    setFormError(validateTotals(next));

    await syncPendingOrder(next);
  };

  const submitOrder = async () => {
    if (!selectedTrip) return;
    if (isOrderLocked) {
      setFormError(t("This order is already accepted and cannot be edited."));
      return;
    }
    if (products.length === 0) {
      setFormError(t("Add at least one product."));
      return;
    }

    const totalsMessage = validateTotals(products);
    if (totalsMessage) {
      setFormError(totalsMessage);
      return;
    }

    setSaving(true);
    setFormError(null);
    try {
      const response = await fetch(buildApiUrl(`/api/Trip/${selectedTrip.id}/accept`), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          RequesterId: session.id,
          Products: products.map((p) => ({
            Name: p.name.trim(),
            Description: p.description.trim(),
            Category: p.category,
            Quantity: Math.max(1, p.quantity),
          })),
        }),
      });

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || t("Failed to send request."));
      }

      setSuccessTripId(selectedTrip.id);
      closeModal();
      await loadOrders();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : t("Unable to send request."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div
      className={style.page}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
    >
      <HeaderHomeButton href={dashboardHref} label={dashboardLabel} />

      {successTripId && (
        <div className={style.success_banner} role="status" aria-live="polite">
          <div>
            <strong>{t("Request sent.")}</strong> {t("You asked this Buddy to bring your order.")}
          </div>
          <a className={style.success_link} href="/requester/my-trips">
            {t("Keep an eye on the status in My Trips")}
          </a>
        </div>
      )}

      <div className={style.header}>
        <div>
          <h1 className={style.title}>{t("Available trips")}</h1>
          <p className={style.subtitle}>{t("Pick an open Buddy trip that matches your schedule.")}</p>
        </div>
      </div>

      <div className={style.filters}>
        <div className={style.filter_field}>
          <label htmlFor="municipalityFilter">{t("Municipality")}</label>
          <select id="municipalityFilter" value={townFilter} onChange={(e) => setTownFilter(e.target.value)}>
            <option value="">{t("All")}</option>
            {uniqueTowns.map((town) => (
              <option key={town} value={town}>
                {town}
              </option>
            ))}
          </select>
        </div>

      </div>

      <div className={style.list}>
        {loading && <div className={style.empty}>{t("Loading trips...")}</div>}
        {!loading && error && <div className={style.empty}>{error}</div>}
        {filteredTrips.map((trip) => (
          <div key={trip.id} className={style.card}>
            <div className={style.card_content}>
              <div className={style.card_body}>
                <span className={style.card_title}>{trip.buddy}</span>
                <div className={style.card_meta}>
                  <span className={style.meta_item}>
                    <MapPin size={16} />
                    {trip.town}
                  </span>
                  <span className={style.meta_item}>
                    <CalendarClock size={16} />
                    {formatDate(trip.departure)}
                  </span>
                  <span className={style.meta_item}>
                    <Users size={16} />
                    <span className={style.remaining_label}>{t("Remaining")}</span>
                    <span
                      className={`${style.pill} ${style.pill_small}`}
                      data-tooltip={t("Small capacity remaining")}
                      aria-label={t("Small capacity remaining")}
                    >
                      {t("S")} {trip.remaining.small}
                    </span>
                    <span
                      className={`${style.pill} ${style.pill_medium}`}
                      data-tooltip={t("Medium capacity remaining")}
                      aria-label={t("Medium capacity remaining")}
                    >
                      {t("M")} {trip.remaining.medium}
                    </span>
                    <span
                      className={`${style.pill} ${style.pill_large}`}
                      data-tooltip={t("Large capacity remaining")}
                      aria-label={t("Large capacity remaining")}
                    >
                      {t("L")} {trip.remaining.large}
                    </span>
                  </span>
                </div>
              </div>
              <div className={style.card_actions}>
                <AccentButton
                  className={style.accept_action}
                  onClick={() => openModal(trip.id)}
                  aria-label={t("Accept trip from {{buddy}}", { buddy: trip.buddy })}
                >
                  {t("Accept")}
                </AccentButton>
              </div>
            </div>
          </div>
        ))}

        {filteredTrips.length === 0 && <div className={style.empty}>{t("No trips match your filters.")}</div>}
      </div>

      {selectedTrip && (
        <div
          className={style.modal_backdrop}
          role="button"
          tabIndex={0}
          aria-modal="true"
          onClick={closeModal}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
              e.preventDefault();
              closeModal();
            }
          }}
        >
          <motion.div
            className={style.modal}
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={style.modal_header}>
              <div>
                <h2>{t("Add your products")}</h2>
                <p className={style.modal_subtitle}>
                  {t("Tell {{buddy}} what you need. Be specific about brand, size, or substitutions.", { buddy: selectedTrip.buddy })}
                </p>
              </div>
              <button className={style.modal_close} onClick={closeModal} aria-label={t("Close")}>
                X
              </button>
            </div>

            {selectedOrder && (
              <div className={style.order_summary}>
                <div className={style.order_summary_header}>
                  <div>
                    <div className={style.order_label}>{t("Your order")}</div>
                    <div className={style.order_meta}>
                      {t("Items")}: {selectedOrder.products.length}
                    </div>
                  </div>
                  <span
                    className={`${style.order_status} ${
                      selectedOrder.status === "Accepted"
                        ? style.order_status_accepted
                        : selectedOrder.status === "Declined"
                          ? style.order_status_declined
                          : style.order_status_pending
                    }`}
                  >
                    {t(selectedOrder.status)}
                  </span>
                </div>
                <div className={style.order_items}>
                  {selectedOrder.products.map((item) => (
                    <div key={item.id} className={style.order_item}>
                      <span className={style.order_item_name}>{item.name}</span>
                      <span className={style.order_item_meta}>
                        {t(item.category)} · {t("Qty")} {item.quantity}
                      </span>
                    </div>
                  ))}
                  {selectedOrder.products.length === 0 && (
                    <div className={style.order_item_empty}>{t("No items yet.")}</div>
                  )}
                </div>
                {isOrderLocked && (
                  <div className={style.order_hint}>{t("This order is accepted and locked.")}</div>
                )}
              </div>
            )}

            <div className={style.modal_capacity}>
              <div className={style.modal_capacity_info}>
                <span className={style.remaining_label}>{t("Remaining capacity")}</span>
                <span
                  className={`${style.pill} ${style.pill_small}`}
                  data-tooltip={t("Small capacity remaining")}
                  aria-label={t("Small capacity remaining")}
                >
                  {t("S")} {selectedTrip.remaining.small}
                </span>
                <span
                  className={`${style.pill} ${style.pill_medium}`}
                  data-tooltip={t("Medium capacity remaining")}
                  aria-label={t("Medium capacity remaining")}
                >
                  {t("M")} {selectedTrip.remaining.medium}
                </span>
                <span
                  className={`${style.pill} ${style.pill_large}`}
                  data-tooltip={t("Large capacity remaining")}
                  aria-label={t("Large capacity remaining")}
                >
                  {t("L")} {selectedTrip.remaining.large}
                </span>
              </div>
              <AccentButton onClick={addProduct} disabled={isOrderLocked}>
                {t("Add product")}
              </AccentButton>
            </div>

            {!isOrderLocked && (
              <div className={style.modal_list}>
              {products.map((p) => {
                const categoryKey = p.category.toLowerCase() as "small" | "medium" | "large";
                const remainingForItem =
                  (selectedTrip?.remaining[categoryKey] ?? 0) -
                  (usedTotals[categoryKey] - p.quantity);
                return (
                  <div key={p.id} className={style.modal_product}>
                    <div className={style.product_header}>
                      <div className={style.product_header_left}>
                        <strong>{p.name || t("New item")}</strong>
                        <span className={style.product_meta}>
                          {t(p.category)} | {t("Qty")} {p.quantity} | {t("Remaining")} {Math.max(0, remainingForItem)}
                        </span>
                      </div>
                      <div className={style.product_header_actions}>
                        <button
                          className={style.collapse_button}
                          onClick={() => updateProduct(p.id, "expanded", !p.expanded)}
                          aria-label={t("Toggle details")}
                          type="button"
                        >
                          {p.expanded ? t("Hide") : t("Show")}
                        </button>
                        <button
                          className={style.remove_button}
                          onClick={() => removeProduct(p.id)}
                          aria-label={t("Remove")}
                          type="button"
                        >
                          {t("Remove")}
                        </button>
                      </div>
                    </div>
                    <AnimatePresence initial={false}>
                      {p.expanded && (
                        <motion.div
                          key="product-details"
                          initial={{ opacity: 0, height: 0, y: -4 }}
                          animate={{ opacity: 1, height: "auto", y: 0 }}
                          exit={{ opacity: 0, height: 0, y: -4 }}
                          transition={{ duration: 0.2, ease: "easeOut" }}
                        >
                          <div className={style.modal_row}>
                            <label htmlFor={`product-name-${p.id}`}>{t("Name")}</label>
                            <input
                              id={`product-name-${p.id}`}
                              value={p.name}
                              onChange={(e) => updateProduct(p.id, "name", e.target.value)}
                              placeholder={t("e.g., Whole wheat bread")}
                            />
                          </div>
                          <div className={style.modal_row}>
                            <label htmlFor={`product-desc-${p.id}`}>{t("Description")}</label>
                            <textarea
                              id={`product-desc-${p.id}`}
                              value={p.description}
                              onChange={(e) => updateProduct(p.id, "description", e.target.value)}
                              placeholder={t("Brand, size, flavor, substitutes, etc.")}
                            />
                          </div>
                          <div className={style.modal_row_inline}>
                            <div>
                              <label htmlFor={`product-cat-${p.id}`}>{t("Category")}</label>
                              <select
                                id={`product-cat-${p.id}`}
                                value={p.category}
                                onChange={(e) => updateProduct(p.id, "category", e.target.value)}
                              >
                                <option value="Small">{t("Small")}</option>
                                <option value="Medium">{t("Medium")}</option>
                                <option value="Large">{t("Large")}</option>
                              </select>
                            </div>
                            <div>
                              <label htmlFor={`product-qty-${p.id}`}>{t("Quantity")}</label>
                              <input
                                id={`product-qty-${p.id}`}
                                type="number"
                                inputMode="numeric"
                                min={1}
                                value={p.quantityInput}
                                onChange={(e) => updateProduct(p.id, "quantity", e.target.value)}
                                onFocus={(e) => e.target.select()}
                              />
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
              {products.length === 0 && <div className={style.empty}>{t("No products yet. Add a small/medium/large item.")}</div>}
              </div>
            )}

            {formError && <div className={style.modal_error}>{formError}</div>}

            {!isOrderLocked && (
              <div className={style.modal_footer}>
                <AccentButton onClick={submitOrder} disabled={saving}>
                  {saving ? t("Sending...") : t("Send request")}
                </AccentButton>
                <button className={style.modal_cancel} onClick={closeModal}>
                  {t("Cancel")}
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </motion.div>
  );
};

export default TripsPage;
