'use client';

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import HeaderHomeButton from "@/components/homeButton/HomeButton";
import { useSession } from "@/contexts/SessionContext";
import { buildApiUrl } from "@/config/api";
import { AccentButton } from "@/components/accentButton";
import style from "./my-trips.module.css";

type OrderStatus = "Pending" | "Accepted" | "Declined";

type OrderProduct = {
  id: number;
  name: string;
  description?: string | null;
  category: string;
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

type FilterTab = "active" | "inactive";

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
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedFilter, setSelectedFilter] = useState<FilterTab>("active");
  const [expandedOrderId, setExpandedOrderId] = useState<number | null>(null);

  useEffect(() => {
    const fetchOrders = async () => {
      if (!session?.id) return;
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(buildApiUrl(`/api/Order/requester/${session.id}`));
        if (!res.ok) {
          throw new Error("Failed to load orders");
        }
        const data = await res.json();
        setOrders(data);
      } catch (err: any) {
        setError(err.message || "Unable to load your trips");
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [session?.id]);

  const activeOrders = useMemo(
    () => orders.filter((o) => o.status === "Accepted" && o.tripId),
    [orders]
  );

  const inactiveOrders = useMemo(
    () => orders.filter((o) => !(o.status === "Accepted" && o.tripId)),
    [orders]
  );

  const visibleOrders = selectedFilter === "active" ? activeOrders : inactiveOrders;

  const formatDate = (value?: string | null) => {
    if (!value) return "TBD";
    const dt = new Date(value);
    return dt.toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  };

  return (
    <motion.div
      className={style.page}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      <HeaderHomeButton href="/requester" label="Back to dashboard" />
      <div className={style.hero}>
        <div>
          <p className={style.kicker}>My Trips</p>
          <h1>Track your requests</h1>
          <p className={style.subhead}>See accepted trips and pending orders in one place.</p>
        </div>
        <div className={style.filters}>
          <button
            className={`${style.filter_btn} ${selectedFilter === "active" ? style.filter_btn_active : ""}`}
            onClick={() => setSelectedFilter("active")}
          >
            Active
          </button>
          <button
            className={`${style.filter_btn} ${selectedFilter === "inactive" ? style.filter_btn_active : ""}`}
            onClick={() => setSelectedFilter("inactive")}
          >
            Inactive
          </button>
        </div>
      </div>

      {loading && <div className={style.placeholder}>Loading your orders...</div>}
      {error && <div className={style.error}>{error}</div>}

      {!loading && !error && visibleOrders.length === 0 && (
        <div className={style.placeholder}>No orders in this view yet.</div>
      )}

      <div className={style.grid}>
        <AnimatePresence>
          {visibleOrders.map((order) => {
            const isExpanded = expandedOrderId === order.orderId;
            const trip = order.trip;
            const title =
              selectedFilter === "active" && trip
                ? `${trip.supermarket} • ${trip.townName ?? "Town"}`
                : `Order #${order.orderId}`;
            const meta = trip ? `Departs ${formatDate(trip.tripStartDate)}` : "No trip linked.";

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
                  <span className={`${style.badge} ${statusBadgeClass(order.status)}`}>{order.status}</span>
                </div>

                <div className={style.products_preview}>
                  {order.products.slice(0, 2).map((p) => (
                    <span key={p.id} className={style.pill}>
                      {p.name} · {p.quantity}x
                    </span>
                  ))}
                  {order.products.length > 2 && (
                    <span className={style.more}>+{order.products.length - 2} more</span>
                  )}
                </div>

                <div className={style.card_actions}>
                  <AccentButton onClick={() => setExpandedOrderId(isExpanded ? null : order.orderId)}>
                    {isExpanded ? "Hide details" : "View details"}
                  </AccentButton>
                </div>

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
                        <span>Trip</span>
                        <span>{trip ? `#${trip.tripId}` : "Not assigned"}</span>
                      </div>
                      <div className={style.detail_row}>
                        <span>When</span>
                        <span>{trip ? formatDate(trip.tripStartDate) : "No trip linked."}</span>
                      </div>
                      <div className={style.detail_row}>
                        <span>Where</span>
                        <span>{trip?.townName ?? "Unknown"}</span>
                      </div>
                      <div className={style.products_block}>
                        <h4>Items</h4>
                        <div className={style.products_list}>
                          {order.products.map((p) => (
                            <div key={p.id} className={style.product_item}>
                              <div className={style.product_name}>{p.name}</div>
                              <div className={style.product_meta}>
                                <span>{p.category}</span>
                                <span>Qty {p.quantity}</span>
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
    </motion.div>
  );
};

export default MyTripsPage;
