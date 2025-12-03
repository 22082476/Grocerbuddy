'use client';

import { useEffect, useMemo, useState } from "react";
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

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  month: "short",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "UTC",
});

const formatDate = (iso: string) => dateFormatter.format(new Date(iso));

const TripsPage = () => {
  const session = useSession();
  const [townFilter, setTownFilter] = useState<string>("");
  const [successTripId, setSuccessTripId] = useState<number | null>(null);
  const [trips, setTrips] = useState<TripCard[]>([]);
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

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(buildApiUrl("/api/Trip"));
        if (!response.ok) {
          throw new Error("Failed to load trips.");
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
        setError(err instanceof Error ? err.message : "Unable to load trips.");
        setTrips([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const uniqueTowns = useMemo(() => Array.from(new Set(trips.map((t) => t.town))), [trips]);

  const filteredTrips = useMemo(() => {
    return trips
      .filter((trip) => !townFilter || trip.town === townFilter)
      .sort((a, b) => new Date(a.departure).getTime() - new Date(b.departure).getTime());
  }, [townFilter, trips]);

  const dashboardHref = session.role === "Supplier" ? "/supplier" : "/requester";
  const dashboardLabel = session.role === "Supplier" ? "Back to supplier dashboard" : "Back to receiver dashboard";

  const selectedTrip = selectedTripId ? trips.find((t) => t.id === selectedTripId) ?? null : null;

  const usedTotals = products.reduce(
    (acc, p) => {
      acc[p.category.toLowerCase() as "small" | "medium" | "large"] += p.quantity;
      return acc;
    },
    { small: 0, medium: 0, large: 0 }
  );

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
          category: (p.category ?? "Small") as "Small" | "Medium" | "Large",
          quantity: p.quantity ?? 1,
          quantityInput: (p.quantity ?? 1).toString(),
          expanded: false,
        }));
        setProducts(mapped);
      } catch {
        // ignore load errors; modal can still be used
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

  const getAllowedForCategory = (category: "small" | "medium" | "large", currentId?: string) => {
    const currentRemaining = selectedTrip?.remaining[category] ?? 0;
    const otherUsage = products
      .filter((p) => p.id !== currentId && p.category.toLowerCase() === category)
      .reduce((sum, p) => sum + p.quantity, 0);
    return Math.max(0, currentRemaining - otherUsage);
  };

  const updateProduct = (
    id: string,
    field: "name" | "description" | "quantity" | "category" | "expanded",
    value: string | number | boolean
  ) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        if (field === "quantity") {
          const raw = String(value);
          const parsed = parseInt(raw, 10);
          if (!Number.isFinite(parsed)) {
            return { ...p, quantityInput: raw };
          }
          const desired = parsed;
          if (desired <= 0) {
            return { ...p, quantityInput: raw };
          }
          const categoryKey = p.category.toLowerCase() as "small" | "medium" | "large";
          const allowed = getAllowedForCategory(categoryKey, p.id);
          if (allowed <= 0) {
            setFormError("No remaining capacity in that size.");
            return { ...p, quantityInput: raw };
          }
          if (desired > allowed) {
            setFormError("Requested quantity exceeds capacity.");
            return { ...p, quantityInput: raw };
          }
          setFormError(null);
          const clamped = Math.max(1, desired);
          return { ...p, quantity: clamped, quantityInput: raw };
        }
        if (field === "category") {
          const newCategory = (value as string) as "Small" | "Medium" | "Large";
          const categoryKey = newCategory.toLowerCase() as "small" | "medium" | "large";
          const allowed = getAllowedForCategory(categoryKey, p.id);
          if (allowed === 0) {
            setFormError("No remaining capacity in that size.");
            return { ...p, category: newCategory, quantity: p.quantity, quantityInput: p.quantityInput };
          }
          setFormError(null);
          const clamped = Math.min(p.quantity, allowed);
          return { ...p, category: newCategory, quantity: clamped, quantityInput: clamped.toString() };
        }
        if (field === "expanded") {
          return { ...p, expanded: Boolean(value) };
        }
        return { ...p, [field]: value };
      })
    );
    setFormError(null);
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
      setFormError(err instanceof Error ? err.message : "Unable to save changes.");
    }
  };

  const removeProduct = async (id: string) => {
    const next = products.filter((p) => p.id !== id);
    setProducts(next);
    setFormError(null);

    await syncPendingOrder(next);
  };

  const submitOrder = async () => {
    if (!selectedTrip) return;
    if (products.length === 0) {
      setFormError("Add at least one product.");
      return;
    }

    // Recompute totals with current products
    const totals = products.reduce(
      (acc, p) => {
        acc[p.category.toLowerCase() as "small" | "medium" | "large"] += p.quantity;
        return acc;
      },
      { small: 0, medium: 0, large: 0 }
    );

    if (
      totals.small > selectedTrip.remaining.small ||
      totals.medium > selectedTrip.remaining.medium ||
      totals.large > selectedTrip.remaining.large
    ) {
      setFormError("Requested quantities exceed this Buddy's capacity.");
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
        throw new Error(message || "Failed to send request.");
      }

      // Adjust remaining locally
      setTrips((prev) =>
        prev.map((t) =>
          t.id === selectedTrip.id
            ? {
                ...t,
                remaining: {
                  small: Math.max(0, t.remaining.small - totals.small),
                  medium: Math.max(0, t.remaining.medium - totals.medium),
                  large: Math.max(0, t.remaining.large - totals.large),
                },
              }
            : t
        )
      );

      setSuccessTripId(selectedTrip.id);
      closeModal();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Unable to send request.");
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
            <strong>Request sent.</strong> You asked this Buddy to bring your order.
          </div>
          <a className={style.success_link} href="/requester/my-trips">
            Keep an eye on the status in My Trips
          </a>
        </div>
      )}

      <div className={style.header}>
        <div>
          <h1 className={style.title}>Available trips</h1>
          <p className={style.subtitle}>Pick an open Buddy trip that matches your schedule.</p>
        </div>
      </div>

      <div className={style.filters}>
        <div className={style.filter_field}>
          <label>Municipality</label>
          <select value={townFilter} onChange={(e) => setTownFilter(e.target.value)}>
            <option value="">All</option>
            {uniqueTowns.map((town) => (
              <option key={town} value={town}>
                {town}
              </option>
            ))}
          </select>
        </div>

      </div>

      <div className={style.list}>
        {loading && <div className={style.empty}>Loading trips...</div>}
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
                    <span className={style.remaining_label}>Remaining</span>
                    <span
                      className={`${style.pill} ${style.pill_small}`}
                      data-tooltip="Small bag capacity remaining"
                      aria-label="Small bag capacity remaining"
                    >
                      S {trip.remaining.small}
                    </span>
                    <span
                      className={`${style.pill} ${style.pill_medium}`}
                      data-tooltip="Medium bag capacity remaining"
                      aria-label="Medium bag capacity remaining"
                    >
                      M {trip.remaining.medium}
                    </span>
                    <span
                      className={`${style.pill} ${style.pill_large}`}
                      data-tooltip="Large bag capacity remaining"
                      aria-label="Large bag capacity remaining"
                    >
                      L {trip.remaining.large}
                    </span>
                  </span>
                </div>
              </div>
              <div className={style.card_actions}>
                <AccentButton
                  className={style.accept_action}
                  onClick={() => openModal(trip.id)}
                  aria-label={`Accept trip from ${trip.buddy}`}
                >
                  Accept
                </AccentButton>
              </div>
            </div>
          </div>
        ))}

        {filteredTrips.length === 0 && <div className={style.empty}>No trips match your filters.</div>}
      </div>

      {selectedTrip && (
        <div className={style.modal_backdrop} role="dialog" aria-modal="true" onClick={closeModal}>
          <motion.div
            className={style.modal}
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={style.modal_header}>
              <div>
                <h2>Add your products</h2>
                <p className={style.modal_subtitle}>
                  Tell {selectedTrip.buddy} what you need. Be specific about brand, size, or substitutions.
                </p>
              </div>
              <button className={style.modal_close} onClick={closeModal} aria-label="Close">
                ✕
              </button>
            </div>

            <div className={style.modal_capacity}>
              <div className={style.modal_capacity_info}>
                <span className={style.remaining_label}>Remaining capacity</span>
                <span
                  className={`${style.pill} ${style.pill_small}`}
                  data-tooltip="Small capacity remaining"
                  aria-label="Small capacity remaining"
                >
                  S {selectedTrip.remaining.small}
                </span>
                <span
                  className={`${style.pill} ${style.pill_medium}`}
                  data-tooltip="Medium capacity remaining"
                  aria-label="Medium capacity remaining"
                >
                  M {selectedTrip.remaining.medium}
                </span>
                <span
                  className={`${style.pill} ${style.pill_large}`}
                  data-tooltip="Large capacity remaining"
                  aria-label="Large capacity remaining"
                >
                  L {selectedTrip.remaining.large}
                </span>
              </div>
              <AccentButton onClick={addProduct}>Add product</AccentButton>
            </div>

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
                        <strong>{p.name || "New item"}</strong>
                        <span className={style.product_meta}>
                          {p.category} · Qty {p.quantity} · Remaining {Math.max(0, remainingForItem)}
                        </span>
                      </div>
                      <div className={style.product_header_actions}>
                        <button
                          className={style.collapse_button}
                          onClick={() => updateProduct(p.id, "expanded", !p.expanded)}
                          aria-label="Toggle details"
                          type="button"
                        >
                          {p.expanded ? "Hide" : "Show"}
                        </button>
                        <button className={style.remove_button} onClick={() => removeProduct(p.id)} aria-label="Remove" type="button">
                          Remove
                        </button>
                      </div>
                    </div>
                    <AnimatePresence initial={false}>
                      {p.expanded && (
                        <motion.div
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.15 }}
                        >
                          <div className={style.modal_row}>
                            <label>Name</label>
                            <input
                              value={p.name}
                              onChange={(e) => updateProduct(p.id, "name", e.target.value)}
                              placeholder="e.g., Whole wheat bread"
                            />
                          </div>
                          <div className={style.modal_row}>
                            <label>Description</label>
                            <textarea
                              value={p.description}
                              onChange={(e) => updateProduct(p.id, "description", e.target.value)}
                              placeholder="Brand, size, flavor, substitutes, etc."
                            />
                          </div>
                          <div className={style.modal_row_inline}>
                            <div>
                              <label>Category</label>
                              <select
                                value={p.category}
                                onChange={(e) => updateProduct(p.id, "category", e.target.value)}
                              >
                                <option value="Small">Small</option>
                                <option value="Medium">Medium</option>
                                <option value="Large">Large</option>
                              </select>
                            </div>
                            <div>
          <label>Quantity</label>
                            <input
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
              {products.length === 0 && <div className={style.empty}>No products yet. Add a small/medium/large item.</div>}
            </div>

            {formError && <div className={style.modal_error}>{formError}</div>}

            <div className={style.modal_footer}>
              <AccentButton onClick={submitOrder} disabled={saving}>
                {saving ? "Sending..." : "Send request"}
              </AccentButton>
              <button className={style.modal_cancel} onClick={closeModal}>
                Cancel
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
};

export default TripsPage;
