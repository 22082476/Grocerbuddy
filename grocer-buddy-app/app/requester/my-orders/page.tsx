'use client';

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";
import HeaderHomeButton from "@/components/homeButton/HomeButton";
import { useSession } from "@/contexts/SessionContext";
import { buildApiUrl } from "@/config/api";
import { AccentButton } from "@/components/accentButton";
import style from "./my-orders.module.css";

type OrderStatus = "Pending" | "Accepted" | "Declined";

type OrderProduct = {
  id: number;
  name: string;
  description?: string | null;
  category: "Small" | "Medium" | "Large";
  quantity: number;
};

type OrderItem = {
  orderId: number;
  status: OrderStatus;
  tripId?: number | null;
  trip?: {
    tripId: number;
    supermarket: string;
    townModelId: number;
    townName?: string | null;
    tripStartDate: string;
    tripOffsetDate: string;
  } | null;
  products: OrderProduct[];
};

type FilterTab = "accepted" | "pending" | "declined";

const statusBadgeClass = (status: OrderStatus) => {
  switch (status) {
    case "Accepted":
      return style.badge_success;
    case "Pending":
      return style.badge_pending;
    case "Declined":
      return style.badge_declined;
    default:
      return "";
  }
};

const MyTripsPage = () => {
  const session = useSession();
  const { t } = useTranslation();
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedFilter, setSelectedFilter] = useState<FilterTab>("accepted");
  const [expandedOrderId, setExpandedOrderId] = useState<number | null>(null);
  const [removingOrderId, setRemovingOrderId] = useState<number | null>(null);
  const [removeTarget, setRemoveTarget] = useState<OrderItem | null>(null);

  useEffect(() => {
    const fetchOrders = async () => {
      if (!session?.id) return;
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(buildApiUrl(`/api/Order/requester/${session.id}`));
        if (!res.ok) {
          throw new Error(t("Failed to load orders"));
        }
        const data = await res.json();
        setOrders(data);
      } catch (err: any) {
        setError(err.message || t("Unable to load your trips"));
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [session?.id]);

  const acceptedOrders = useMemo(
    () => orders.filter((o) => o.status === "Accepted"),
    [orders]
  );

  const pendingOrders = useMemo(
    () => orders.filter((o) => o.status === "Pending"),
    [orders]
  );

  const declinedOrders = useMemo(
    () => orders.filter((o) => o.status === "Declined"),
    [orders]
  );

  const visibleOrders =
    selectedFilter === "accepted"
      ? acceptedOrders
      : selectedFilter === "pending"
        ? pendingOrders
        : declinedOrders;

  const formatDate = (value?: string | null) => {
    if (!value) return t("TBD");
    const dt = new Date(value);
    return dt.toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  };

  const canRemoveOrder = (order: OrderItem) => {
    if (order.status === "Declined") return false;
    if (!order.trip) {
      return order.status === "Pending";
    }
    const offsetMs = new Date(order.trip.tripOffsetDate).getTime();
    return Number.isFinite(offsetMs) && offsetMs > Date.now();
  };

  const isRemovalClosed = (order: OrderItem) => {
    if (!order.trip || order.status === "Declined") return false;
    const offsetMs = new Date(order.trip.tripOffsetDate).getTime();
    return Number.isFinite(offsetMs) && offsetMs <= Date.now();
  };

  const handleRemoveOrder = async (order: OrderItem) => {
    if (!session?.id) return;
    if (!canRemoveOrder(order)) {
      setError(t("This order can no longer be removed."));
      return;
    }

    setRemovingOrderId(order.orderId);
    setError(null);

    try {
      const res = await fetch(
        buildApiUrl(`/api/Order/${order.orderId}?requesterId=${session.id}`),
        { method: "DELETE" }
      );
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || t("Failed to remove order"));
      }

      setOrders((prev) => {
        if (!order.trip) {
          return prev.filter((o) => o.orderId !== order.orderId);
        }
        return prev.map((o) =>
          o.orderId === order.orderId
            ? { ...o, status: "Pending", tripId: null, trip: null }
            : o
        );
      });
      setExpandedOrderId((prev) => (prev === order.orderId ? null : prev));
      setRemoveTarget(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("Unable to remove order"));
    } finally {
      setRemovingOrderId(null);
    }
  };

  useEffect(() => {
    if (!removeTarget) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setRemoveTarget(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [removeTarget]);

  return (
    <motion.div
      className={style.page}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      <div className={style.content}>
        <HeaderHomeButton href="/requester" label={t("Back to dashboard")} />
        <div className={style.hero}>
          <div>
            <p className={style.kicker}>{t("My Orders")}</p>
            <h1>{t("Track your requests")}</h1>
            <p className={style.subhead}>{t("See accepted trips and pending orders in one place.")}</p>
          </div>
          <div className={style.filters}>
            <button
              className={`${style.filter_btn} ${selectedFilter === "accepted" ? style.filter_btn_active : ""}`}
              onClick={() => setSelectedFilter("accepted")}
            >
              {t("Accepted")}
            </button>
            <button
              className={`${style.filter_btn} ${selectedFilter === "pending" ? style.filter_btn_active : ""}`}
              onClick={() => setSelectedFilter("pending")}
            >
              {t("Pending")}
            </button>
            <button
              className={`${style.filter_btn} ${selectedFilter === "declined" ? style.filter_btn_active : ""}`}
              onClick={() => setSelectedFilter("declined")}
            >
              {t("Declined")}
            </button>
          </div>
        </div>

        {loading && <div className={style.placeholder}>{t("Loading your orders...")}</div>}
        {error && <div className={style.error}>{error}</div>}

        {!loading && !error && visibleOrders.length === 0 && (
          <div className={style.placeholder}>{t("No orders in this view yet.")}</div>
        )}

        <div className={style.grid}>
          <AnimatePresence>
            {visibleOrders.map((order) => {
            const isExpanded = expandedOrderId === order.orderId;
            const trip = order.trip;
            const title =
              selectedFilter === "accepted" && trip
                ? `${trip.supermarket} - ${trip.townName ?? t("Town")}`
                : `${t("Order")} #${order.orderId}`;
            const meta = trip ? `${t("Departs")} ${formatDate(trip.tripStartDate)}` : t("No trip linked.");

            return (
              <motion.div
                key={order.orderId}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className={`${style.card} ${isExpanded ? style.card_expanded : ""}`}
              >
                <div className={style.card_header}>
                  <div>
                    <div className={style.title}>{title}</div>
                    <div className={style.meta}>{meta}</div>
                  </div>
                  <span className={`${style.badge} ${statusBadgeClass(order.status)}`}>{t(order.status)}</span>
                </div>

                <div className={style.products_preview}>
                  {order.products.slice(0, 2).map((p) => (
                    <span key={p.id} className={style.pill}>
                      {p.name} ({t("Qty")} {p.quantity})
                    </span>
                  ))}
                  {order.products.length > 2 && (
                    <span className={style.more}>+{order.products.length - 2} {t("more")}</span>
                  )}
                </div>

                <div className={style.card_actions}>
                  <AccentButton onClick={() => setExpandedOrderId(isExpanded ? null : order.orderId)}>
                    {isExpanded ? t("Hide details") : t("View details")}
                  </AccentButton>
                  {canRemoveOrder(order) && (
                    <button
                      type="button"
                      className={style.remove_btn}
                      disabled={removingOrderId === order.orderId}
                      onClick={() => setRemoveTarget(order)}
                    >
                      {removingOrderId === order.orderId
                        ? t("Removing...")
                        : order.trip
                          ? t("Remove order")
                          : t("Cancel order")}
                    </button>
                  )}
                </div>
                {isRemovalClosed(order) && (
                  <div className={style.removal_hint}>
                    {t("Removal closed on {{date}}", { date: formatDate(order.trip?.tripOffsetDate) })}
                  </div>
                )}

                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      key="details"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className={style.details}
                    >
                      <div className={style.detail_row}>
                        <span>{t("Trip")}</span>
                        <span>{trip ? `#${trip.tripId}` : t("Not assigned")}</span>
                      </div>
                      <div className={style.detail_row}>
                        <span>{t("When")}</span>
                        <span>{trip ? formatDate(trip.tripStartDate) : t("No trip linked.")}</span>
                      </div>
                      <div className={style.detail_row}>
                        <span>{t("Where")}</span>
                        <span>{trip?.townName ?? t("Unknown")}</span>
                      </div>
                      <div className={style.products_block}>
                        <h4>{t("Items")}</h4>
                        <div className={style.products_list}>
                          {order.products.map((p) => (
                            <div key={p.id} className={style.product_item}>
                              <div className={style.product_name}>{p.name}</div>
                              <div className={style.product_meta}>
                                <span>{t(p.category)}</span>
                                <span>{t("Qty")} {p.quantity}</span>
                              </div>
                              {p.description && <div className={style.product_desc}>{p.description}</div>}
                            </div>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
            })}
          </AnimatePresence>
        </div>
        <AnimatePresence>
          {removeTarget && (
            <motion.div
              className={style.modal_backdrop}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setRemoveTarget(null)}
            >
              <motion.div
                className={style.modal}
                initial={{ opacity: 0, y: 12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.98 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
                onClick={(event) => event.stopPropagation()}
              >
                <div className={style.modal_header}>
                  <h3>{removeTarget.trip ? t("Remove order") : t("Cancel order")}</h3>
                <button
                  type="button"
                  className={style.modal_close}
                  onClick={() => setRemoveTarget(null)}
                  disabled={removingOrderId === removeTarget.orderId}
                >
                  X
                </button>
                </div>
                <p className={style.modal_body}>
                  {removeTarget.trip
                    ? t("This will remove your order from the trip.")
                    : t("This will cancel your order.")}
                </p>
                {removeTarget.trip && (
                  <p className={style.modal_deadline}>
                    {t("Removal deadline: {{date}}", { date: formatDate(removeTarget.trip.tripOffsetDate) })}
                  </p>
                )}
                <div className={style.modal_actions}>
                  <button
                    type="button"
                    className={style.modal_cancel}
                    onClick={() => setRemoveTarget(null)}
                    disabled={removingOrderId === removeTarget.orderId}
                  >
                    {t("Cancel")}
                  </button>
                  <AccentButton
                    onClick={() => handleRemoveOrder(removeTarget)}
                    disabled={removingOrderId === removeTarget.orderId}
                  >
                    {removingOrderId === removeTarget.orderId
                      ? t("Removing...")
                      : removeTarget.trip
                        ? t("Remove order")
                        : t("Cancel order")}
                  </AccentButton>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default MyTripsPage;


