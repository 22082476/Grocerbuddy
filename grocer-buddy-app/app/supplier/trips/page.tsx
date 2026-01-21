'use client';
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarClock, MapPin, Package, AlertCircle } from "lucide-react";
import { useSupplierContext } from "@/contexts/SupplierContext/SupplierContext";
import { Order } from "@/contexts/SupplierContext/SupplierTypes";
import { AccentButton } from "@/components/accentButton";
import HeaderHomeButton from "@/components/homeButton/HomeButton";
import { OrderCard } from "./OrderCard";
import style from "./trips.module.css";

export type TripCard = {
  id: number;
  town: string;
  supermarket: string;
  status: string;
  departureOffset: string;
  departure: string;
  offsetDate: string;
  capacity: Record<"small" | "medium" | "large", number>;
  remaining: Record<"small" | "medium" | "large", number>;
  orders: Order[];
  pendingOrders: Order[];
};

const allStatuses = ["Open", "Pending", "InProgress", "Closed", "Cancelled"];

export const StatusBadge = ({ status }: { status: string }) => {
  const { t } = useTranslation();
  const getStatusStyle = (s: string) => {
    switch (s) {
      case "Open": return style.badge_green;
      case "Pending": return style.badge_yellow;
      case "InProgress": return style.badge_blue;
      case "Cancelled": return style.badge_red;
      case "Closed": return style.badge_gray;
      default: return style.badge_gray;
    }
  };
  return <span className={`${style.badge} ${getStatusStyle(status)}`}>{t(status)}</span>;
};

export const CapacityBar = ({ label, total, remaining }: { label: string, total: number, remaining: number }) => {
  const used = total - remaining;
  const percentage = total > 0 ? (used / total) * 100 : 0;
  const barColor = percentage == 100 ? '#ef4444' : percentage >= 90 ? '#cca809ff' : '#3b82f6';

  return (
    <div className={style.capacity_row}>
      <div className={style.capacity_labels}>
        <span className={style.cap_label}>{label}</span>
        <span className={style.cap_value}>{used} / {total}</span>
      </div>
      <div className={style.progress_bg}>
        <div
          className={style.progress_fill}
          style={{ width: `${percentage}%`, backgroundColor: barColor }}
        />
      </div>
    </div>
  );
};

const SupplierTripsPage = () => {
  const { t } = useTranslation();
  const {
    allTowns,
    activeTrips,
    pendingOrders,
    handlePendingOrder,
    handleCancelOrder,
    handleCancelTrip,
    refreshTrips
  } = useSupplierContext();
  const [activeFilters, setActiveFilters] = useState<string[]>([...allStatuses]);
  const [selectedTripId, setSelectedTripId] = useState<number | null>(null);
  const [cancelTarget, setCancelTarget] = useState<{ trip: TripCard; order: Order } | null>(null);
  const [cancelingOrderId, setCancelingOrderId] = useState<number | null>(null);
  const [cancelTripTarget, setCancelTripTarget] = useState<TripCard | null>(null);
  const [cancelingTripId, setCancelingTripId] = useState<number | null>(null);

  const dashboardHref = "/supplier";
  const dashboardLabel = t("Back to dashboard");

  useEffect(() => {
    if (!selectedTripId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedTripId(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedTripId]);

  useEffect(() => {
    refreshTrips();
  }, [refreshTrips]);

  const closeModal = () => {
    setSelectedTripId(null);
  };

  // Optimized Data Derivation (No useEffect needed)
  const formattedTrips = useMemo(() => {
    if (!activeTrips || !allTowns) return [];

    return activeTrips.map((trip: any): TripCard => {
      const currentTrip: TripCard = {
        id: trip.tripId,
        town: allTowns.find((town) => town.id === trip.townModelId)?.name || t("Unknown Town"),
        supermarket: trip.supermarket,
        status: trip.status,
        departureOffset: `${t("Closing time")}: ${new Date(trip.tripOffsetDate).toLocaleString('en-US', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}`,
        departure: new Date(trip.tripStartDate).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' }),
        offsetDate: trip.tripOffsetDate,
        capacity: {
          small: trip.capacity.smallCapacity || 0,
          medium: trip.capacity.mediumCapacity || 0,
          large: trip.capacity.largeCapacity || 0,
        },
        remaining: {
          small: trip.capacity.smallCapacity || 0,
          medium: trip.capacity.mediumCapacity || 0,
          large: trip.capacity.largeCapacity || 0,
        },
        orders: trip.orders || [],
        pendingOrders: pendingOrders ? pendingOrders[trip.tripId] || [] : []
      };

      // Calculate usage
      currentTrip.orders.forEach((order) => {
        order.products.forEach((product) => {
          if (product.category === "Small") currentTrip.remaining.small -= product.quantity;
          else if (product.category === "Medium") currentTrip.remaining.medium -= product.quantity;
          else if (product.category === "Large") currentTrip.remaining.large -= product.quantity;
        });
      });

      return currentTrip;
    });
  }, [activeTrips, pendingOrders, allTowns, t]);

  const filteredTrips = useMemo(() => {
    return formattedTrips.filter((trip) => activeFilters.includes(trip.status));
  }, [formattedTrips, activeFilters]);

  const handleModalAction = async (tripId: number, orderId: number, action: 'accept' | 'decline') => {
    await handlePendingOrder(tripId, orderId, action);
    // Idk of we automatisch willen sluiten na actie
    // setSelectedTripId(null); 
  };

  const openCancelModal = (trip: TripCard, order: Order) => {
    setCancelTarget({ trip, order });
  };

  const handleCancelConfirmedOrder = async () => {
    if (!cancelTarget) return;
    setCancelingOrderId(cancelTarget.order.orderId);
    const success = await handleCancelOrder(cancelTarget.order.orderId);
    setCancelingOrderId(null);
    if (success) {
      setCancelTarget(null);
    }
  };

  const openCancelTripModal = (trip: TripCard) => {
    setCancelTripTarget(trip);
  };

  const handleCancelTripConfirmed = async () => {
    if (!cancelTripTarget) return;
    setCancelingTripId(cancelTripTarget.id);
    const success = await handleCancelTrip(cancelTripTarget.id);
    setCancelingTripId(null);
    if (success) {
      setCancelTripTarget(null);
      setSelectedTripId(null);
    }
  };

  const toggleFilter = (status: string) => {
    setActiveFilters(prev =>
      prev.includes(status) ? prev.filter(s => s !== status) : [...prev, status]
    );
  };

  return (
    <motion.div
      className={style.page}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
    >
      <HeaderHomeButton href={dashboardHref} label={dashboardLabel} />

      <div className={style.header}>
        <div>
          <h1 className={style.title}>{t("Active trips")}</h1>
          <p className={style.subtitle}>{t("An overview of your personal trips.")}</p>
        </div>

        <div className={style.filters_wrapper}>
          <span className={style.filter_label}>{t("Filter by status:")}</span>
          <div className={style.filters}>
            {allStatuses.map((status) => (
              <button
                key={status}
                className={`${style.filter_button} ${activeFilters.includes(status) ? style.active : ""}`}
                onClick={() => toggleFilter(status)}
              >
                {t(status)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className={style.grid_container}>
        <AnimatePresence mode="sync">
          {filteredTrips.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className={style.empty_state}
            >
              <AlertCircle size={48} className={style.empty_icon} />
              <h3>{t("No trips found")}</h3>
              <p>{t("Adjust your filters or create a new trip to get started.")}</p>
            </motion.div>
          ) : (
            filteredTrips.map((trip) => (
              <motion.div
                key={trip.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.15, ease: "easeOut" }}
                className={style.card}
              >
                {/* Card Header */}
                <div className={style.card_header}>
                  <div className={style.town_group}>
                    <MapPin size={18} className={style.icon_accent} />
                    <span className={style.town_name}>{trip.town}</span>
                    <span className={style.town_name}> - {trip.supermarket}</span>
                  </div>
                  <div>
                    <StatusBadge status={trip.status} />
                    {trip.status === "Pending" && (
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          backgroundColor: "#dc2626",
                          color: "white",
                          borderRadius: "50%",
                          width: "18px",
                          height: "18px",
                          marginLeft: "5px",
                          fontWeight: "bold",
                          fontSize: "13px",
                          lineHeight: 1,
                        }}
                      >
                        !
                      </span>
                    )}
                  </div>
                </div>

                {/* Card Body */}
                <div className={style.card_body}>
                  <div className={style.info_row}>
                    <CalendarClock size={16} className={style.icon_muted} />
                    <span>{trip.departure}</span>
                    <span className={style.offset_tag}>{trip.departureOffset}</span>
                  </div>

                  <div className={style.divider} />

                  <div className={style.capacity_section}>
                    <div className={style.section_title}>
                      <Package size={14} /> <span>{t("Load Capacity")}</span>
                    </div>
                    <CapacityBar label={t("Small")} total={trip.capacity.small} remaining={trip.remaining.small} />
                    <CapacityBar label={t("Medium")} total={trip.capacity.medium} remaining={trip.remaining.medium} />
                    <CapacityBar label={t("Large")} total={trip.capacity.large} remaining={trip.remaining.large} />
                  </div>
                </div>

                {/* Card Footer */}
                <div className={style.card_footer}>
                  <AccentButton
                    onClick={() => setSelectedTripId(trip.id)}
                    icon={<CalendarClock size={16} />}
                    className={style.manage_button}
                  >
                    {t("Manage Orders")} ({trip.orders.length + (trip.pendingOrders ? trip.pendingOrders.length : 0)})
                  </AccentButton>
                  {trip.status !== "Closed" && trip.status !== "Cancelled" && (
                    <button
                      type="button"
                      className={style.cancel_trip_button}
                      onClick={() => openCancelTripModal(trip)}
                      disabled={cancelingTripId === trip.id}
                    >
                      {cancelingTripId === trip.id ? t("Canceling...") : t("Cancel trip")}
                    </button>
                  )}
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
      {selectedTripId && (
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
                <h2>{t("Manage the orders for your Trip!")}</h2>
                <p className={style.modal_subtitle}>
                  {t("Accept or decline pending orders, manage your trip capacity.")}
                </p>
              </div>
              <button className={style.modal_close} onClick={closeModal} aria-label={t("Close")}>
                X
              </button>
            </div>
            <div className={style.modal_content}>
              {filteredTrips.map((trip) => {
                if (trip.id !== selectedTripId) return null;
                return (<div key={trip.id}>
                  <div className={style.modal_trip_header}>
                    <h3 className={style.modal_trip_title}>
                      {t("Trip to")} {trip.town} - {trip.supermarket} <StatusBadge status={trip.status} />
                    </h3>
                    <h4 className={style.modal_trip_title}>
                      {trip.departureOffset}
                    </h4>
                  </div>

                  <div className={style.modal_section}>
                    <div className={style.modal_trip_details}>
                      <h4 className={style.section_title} style={{ marginTop: "-5px" }}><strong>{t("Trip Capacity")}</strong></h4>
                      <CapacityBar label={t("Small")} total={trip.capacity.small} remaining={trip.remaining.small} />
                      <CapacityBar label={t("Medium")} total={trip.capacity.medium} remaining={trip.remaining.medium} />
                      <CapacityBar label={t("Large")} total={trip.capacity.large} remaining={trip.remaining.large} />
                    </div>
                    <h4>{t("Pending Orders")} ({trip.pendingOrders?.length || 0})</h4>
                    {trip.pendingOrders?.length > 0 ? (
                      trip.pendingOrders.map((order) => (
                        <OrderCard
                          key={order.orderId}
                          order={order}
                          isPending={true}
                          onAccept={(id) => handleModalAction(trip.id, id, 'accept')}
                          onDecline={(id) => handleModalAction(trip.id, id, 'decline')}
                        />
                      ))
                    ) : <p className={style.empty_text}>{t("No pending orders.")}</p>}

                    <h4>{t("Confirmed Orders")} ({trip.orders.length})</h4>
                    {trip.orders.length > 0 ? (
                      trip.orders.map((order) => {
                        const canCancel = new Date(trip.offsetDate).getTime() > Date.now();
                        return (
                          <OrderCard
                            key={order.orderId}
                            order={order}
                            onCancel={canCancel ? () => openCancelModal(trip, order) : undefined}
                            cancelDisabled={!canCancel}
                          />
                        );
                      })
                    ) : <p className={style.empty_text}>{t("No confirmed orders yet.")}</p>}
                  </div>
                </div>);
              })}
            </div>
          </motion.div>
        </div>
      )}
      {cancelTarget && (
        <div className={style.modal_backdrop} role="dialog" aria-modal="true" onClick={() => setCancelTarget(null)}>
          <motion.div
            className={style.modal}
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={style.modal_header}>
              <div>
                <h2>{t("Cancel order")}</h2>
                <p className={style.modal_subtitle}>
                  {t("Cancel this order for {{name}}?", { name: cancelTarget.order.requester.fullName })}
                </p>
              </div>
              <button className={style.modal_close} onClick={() => setCancelTarget(null)} aria-label={t("Close")}>
                X
              </button>
            </div>
            <div className={style.modal_body}>
              <p>{t("This will remove the order from the trip.")}</p>
              <p>{t("Cancellations are only allowed before the cutoff time.")}</p>
            </div>
            <div className={style.modal_footer}>
              <AccentButton
                onClick={handleCancelConfirmedOrder}
                disabled={cancelingOrderId === cancelTarget.order.orderId}
              >
                {cancelingOrderId === cancelTarget.order.orderId ? t("Removing...") : t("Cancel order")}
              </AccentButton>
              <button className={style.modal_cancel} onClick={() => setCancelTarget(null)}>
                {t("Keep order")}
              </button>
            </div>
          </motion.div>
        </div>
      )}
      {cancelTripTarget && (
        <div className={style.modal_backdrop} role="dialog" aria-modal="true" onClick={() => setCancelTripTarget(null)}>
          <motion.div
            className={style.modal}
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={style.modal_header}>
              <div>
                <h2>{t("Cancel trip")}</h2>
                <p className={style.modal_subtitle}>{t("Cancel this trip?")}</p>
              </div>
              <button className={style.modal_close} onClick={() => setCancelTripTarget(null)} aria-label={t("Close")}>
                X
              </button>
            </div>
            <div className={style.modal_body}>
              <p>{t("This will cancel the trip and reopen any orders.")}</p>
            </div>
            <div className={style.modal_footer}>
              <AccentButton
                onClick={handleCancelTripConfirmed}
                disabled={cancelingTripId === cancelTripTarget.id}
              >
                {cancelingTripId === cancelTripTarget.id ? t("Canceling...") : t("Cancel trip")}
              </AccentButton>
              <button className={style.modal_cancel} onClick={() => setCancelTripTarget(null)}>
                {t("Keep trip")}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
};

export default SupplierTripsPage;
