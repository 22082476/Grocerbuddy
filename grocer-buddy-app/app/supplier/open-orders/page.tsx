'use client';

import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { useSession } from "@/contexts/SessionContext";
import HeaderHomeButton from "@/components/homeButton/HomeButton";
import { AccentButton } from "@/components/accentButton";
import style from "./open-orders.module.css";
import { buildApiUrl } from "@/config/api";

type Product = {
  id: number;
  name: string;
  category: string;
  quantity: number;
};

type OpenOrder = {
  orderId: number;
  requesterId: number;
  requesterName: string;
  location: string;
  townModelId: number;
  products: Product[];
};

type SupplierTrip = {
  tripId: number;
  tripStartDate: string;
  tripOffsetDate: string;
  townModelId: number;
  supermarket: string;
  status: string;
  capacity: {
    smallCapacity: number;
    mediumCapacity: number;
    largeCapacity: number;
  };
  orders?: {
    products: Product[];
    status: string;
  }[];
};

type Notice = {
  type: "success" | "error" | "info";
  message: string;
};

const fetchJson = async <T,>(path: string): Promise<T> => {
  const response = await fetch(buildApiUrl(path));
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || "Request failed.");
  }
  return response.json() as Promise<T>;
};

const resolveErrorMessage = (error: unknown, fallback: string) => {
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
};

const calculateOrderTotals = (products: Product[]) =>
  products.reduce(
    (acc, product) => {
      const category = product.category?.toLowerCase();
      if (category === "small") acc.small += product.quantity;
      if (category === "medium") acc.medium += product.quantity;
      if (category === "large") acc.large += product.quantity;
      return acc;
    },
    { small: 0, medium: 0, large: 0 }
  );

const calculateRemainingCapacity = (trip: SupplierTrip) => {
  const remaining = {
    small: trip.capacity?.smallCapacity ?? 0,
    medium: trip.capacity?.mediumCapacity ?? 0,
    large: trip.capacity?.largeCapacity ?? 0,
  };

  (trip.orders ?? []).forEach((order) => {
    order.products.forEach((product) => {
      const category = product.category?.toLowerCase();
      if (category === "small") remaining.small -= product.quantity;
      if (category === "medium") remaining.medium -= product.quantity;
      if (category === "large") remaining.large -= product.quantity;
    });
  });

  return {
    small: Math.max(0, remaining.small),
    medium: Math.max(0, remaining.medium),
    large: Math.max(0, remaining.large),
  };
};

const buildTripOptions = (order: OpenOrder, trips: SupplierTrip[]) => {
  const totals = calculateOrderTotals(order.products);
  return trips
    .filter((trip) => trip.townModelId === order.townModelId)
    .map((trip) => {
      const remaining = calculateRemainingCapacity(trip);
      const hasCapacity =
        remaining.small >= totals.small &&
        remaining.medium >= totals.medium &&
        remaining.large >= totals.large;
      return { trip, remaining, hasCapacity };
    });
};

const OpenOrdersPage = () => {
  const { t } = useTranslation();
  const session = useSession();
  const [orders, setOrders] = useState<OpenOrder[]>([]);
  const [trips, setTrips] = useState<SupplierTrip[]>([]);
  const [loading, setLoading] = useState(true);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const [tripsError, setTripsError] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<OpenOrder | null>(null);
  const [modalMode, setModalMode] = useState<"select" | "create" | null>(null);

  const loadData = useCallback(
    async ({ silent = false }: { silent?: boolean } = {}) => {
      if (!session?.id) {
        setLoading(false);
        return;
      }
      if (!silent) {
        setLoading(true);
      }
      setOrdersError(null);
      setTripsError(null);

      const [ordersResult, tripsResult] = await Promise.allSettled([
        fetchJson<OpenOrder[]>("/api/Order/open"),
        fetchJson<SupplierTrip[]>(`/api/Trip/supplier/${session.id}`),
      ]);

      if (ordersResult.status === "fulfilled") {
        setOrders(ordersResult.value);
      } else {
        setOrders([]);
        setOrdersError(resolveErrorMessage(ordersResult.reason, t("Could not load open orders.")));
      }

      if (tripsResult.status === "fulfilled") {
        setTrips(tripsResult.value);
      } else {
        setTrips([]);
        setTripsError(resolveErrorMessage(tripsResult.reason, t("Could not load your trips.")));
      }

      if (!silent) {
        setLoading(false);
      }
    },
    [session?.id, t]
  );

  useEffect(() => {
    loadData();
  }, [loadData]);

  const activeTrips = useMemo(() => {
    const now = new Date();
    return trips.filter((trip) => {
      const offsetDate = new Date(trip.tripOffsetDate);
      return (
        offsetDate > now &&
        (trip.status === "Open" || trip.status === "Pending")
      );
    });
  }, [trips]);

  const buildCreateTripHref = (order?: OpenOrder) => {
    const params = new URLSearchParams();
    if (order?.townModelId) {
      params.set("townId", order.townModelId.toString());
    }
    params.set("returnTo", "/supplier/open-orders");
    return `/supplier/post-trip?${params.toString()}`;
  };

  const resetModal = () => {
    setSelectedOrder(null);
    setModalMode(null);
  };

  const handleAcceptClick = (order: OpenOrder) => {
    setNotice(null);
    const tripOptions = buildTripOptions(order, activeTrips);
    const availableTrips = tripOptions.filter((option) => option.hasCapacity);

    if (tripOptions.length === 0) {
      setSelectedOrder(order);
      setModalMode("create");
      return;
    }

    if (tripOptions.length === 1 && availableTrips.length === 1) {
      assignOrder(order.orderId, tripOptions[0].trip.tripId);
      return;
    }

    setSelectedOrder(order);
    setModalMode("select");
  };

  const assignOrder = async (orderId: number, tripId: number) => {
    if (!session?.id) return;
    setActionLoading(orderId);
    setNotice(null);

    try {
      const res = await fetch(buildApiUrl(`/api/Order/assign/${orderId}`), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tripId, supplierId: session.id }),
      });

      if (!res.ok) {
        const message = await res.text();
        throw new Error(message || t("Failed to accept order."));
      }

      setOrders((current) => current.filter((order) => order.orderId !== orderId));
      setNotice({ type: "success", message: t("Order assigned to your trip.") });
      resetModal();
      await loadData({ silent: true });
    } catch (err) {
      setNotice({
        type: "error",
        message: resolveErrorMessage(err, t("Something went wrong. Please try again.")),
      });
    } finally {
      setActionLoading(null);
    }
  };

  const ordersList = orders;
  const tripOptions = selectedOrder ? buildTripOptions(selectedOrder, activeTrips) : [];
  const availableTrips = tripOptions.filter((option) => option.hasCapacity);

  return (
    <motion.div
      className={style.page}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
    >
      <HeaderHomeButton href="/supplier" label={t("Back to dashboard")} />

      <div className={style.header}>
        <div className={style.titleRow}>
          <div>
            <h1 className={style.title}>{t("Open Orders")}</h1>
            <p className={style.subtitle}>{t("Neighbors in your area looking for a buddy.")}</p>
          </div>
        </div>
      </div>

      {notice && (
        <div
          className={
            notice.type === "success"
              ? style.noticeSuccess
              : notice.type === "error"
                ? style.noticeError
                : style.noticeInfo
          }
          role={notice.type === "error" ? "alert" : "status"}
        >
          {notice.message}
        </div>
      )}

      {tripsError && (
        <div className={style.noticeError} role="alert">
          {tripsError}
        </div>
      )}

      {!tripsError && activeTrips.length === 0 && (
        <div className={style.noticeInfo} role="status">
          <div className={style.noticeStack}>
            <span>{t("You don't have any active trips yet.")}</span>
            <AccentButton href={buildCreateTripHref()}>
              {t("Create a trip")}
            </AccentButton>
          </div>
        </div>
      )}

      {loading && <div className={style.empty}>{t("Loading open orders...")}</div>}
      {!loading && ordersError && <div className={style.error}>{ordersError}</div>}

      {!loading && ordersList.length === 0 && !ordersError && (
        <div className={style.empty}>
          <h3>{t("No open orders right now")}</h3>
          <p>{t("Check back later!")}</p>
        </div>
      )}

      <div className={style.list}>
        {ordersList.map((order) => (
          <motion.div key={order.orderId} className={style.card} layout>
            <div className={style.cardHeader}>
              <h3>{order.requesterName}</h3>
              <span className={style.location}>{order.location}</span>
            </div>

            <div className={style.productList}>
              {order.products.map((p) => (
                <div key={p.id} className={style.productItem}>
                  <span className={style.qty}>{p.quantity}x</span>
                  <span className={style.name}>{p.name}</span>
                  <span className={style.cat}>{p.category}</span>
                </div>
              ))}
            </div>

            <div className={style.actions}>
              <button
                className={style.acceptBtn}
                onClick={() => handleAcceptClick(order)}
                disabled={actionLoading === order.orderId}
              >
                {actionLoading === order.orderId ? t("Processing...") : t("Accept Request")}
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {modalMode && selectedOrder && (
        <div className={style.modalOverlay} onClick={resetModal} role="dialog" aria-modal="true">
          <div className={style.modal} onClick={(e) => e.stopPropagation()}>
            {modalMode === "select" ? (
              <>
                <div>
                  <h3>{t("Select a Trip")}</h3>
                  <p>{t("Which trip do you want to assign this order to?")}</p>
                </div>

                <div className={style.tripList}>
                  {tripOptions.map(({ trip, remaining, hasCapacity }) => (
                    <button
                      key={trip.tripId}
                      className={`${style.tripBtn} ${!hasCapacity ? style.tripBtnDisabled : ""}`}
                      onClick={() => assignOrder(selectedOrder.orderId, trip.tripId)}
                      disabled={!hasCapacity || actionLoading === selectedOrder.orderId}
                    >
                      <div className={style.tripInfo}>
                        <span className={style.tripName}>{trip.supermarket}</span>
                        <span className={style.tripMeta}>
                          {new Date(trip.tripStartDate).toLocaleDateString()}{" "}
                          {new Date(trip.tripStartDate).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                      <div className={style.tripCapacity}>
                        <span className={style.capacityLabel}>{t("Remaining")}</span>
                        <span className={style.capacityValues}>
                          {t("S")} {remaining.small} · {t("M")} {remaining.medium} · {t("L")} {remaining.large}
                        </span>
                        {!hasCapacity && (
                          <span className={style.capacityWarning}>{t("Not enough capacity")}</span>
                        )}
                      </div>
                    </button>
                  ))}
                </div>

                {tripOptions.length > 0 && availableTrips.length === 0 && (
                  <div className={style.capacityHint}>
                    {t("None of your trips have enough capacity for this order.")}
                  </div>
                )}

                {tripOptions.length > 0 && availableTrips.length === 0 && (
                  <AccentButton href={buildCreateTripHref(selectedOrder)}>
                    {t("Create a new trip")}
                  </AccentButton>
                )}
              </>
            ) : (
              <>
                <div>
                  <h3>{t("No trips found")}</h3>
                  <p>
                    {t("You need an active trip in {{town}} to accept this order.", {
                      town: selectedOrder.location,
                    })}
                  </p>
                </div>
                <AccentButton href={buildCreateTripHref(selectedOrder)}>
                  {t("Create a trip")}
                </AccentButton>
              </>
            )}

            <button className={style.closeBtn} onClick={resetModal}>
              {t("Cancel")}
            </button>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default OpenOrdersPage;
