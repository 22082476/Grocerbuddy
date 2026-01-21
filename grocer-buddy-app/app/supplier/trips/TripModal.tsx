// components/TripModal.tsx
import { motion } from "framer-motion";
import { CapacityBar, StatusBadge } from "./page"; // Assuming these are exported or in same file
import { OrderCard } from "./OrderCard";
import { TripCard } from "./page"; // Your Trip type
import { useTranslation } from "react-i18next";
import style from "./trips.module.css";

type TripModalProps = {
  trip: TripCard;
  onClose: () => void;
  onHandleOrder: (tripId: number, orderId: number, action: 'accept' | 'decline') => void;
};

export const TripModal = ({ trip, onClose, onHandleOrder }: TripModalProps) => {
  const { t } = useTranslation();
  return (
    <div
      className={style.modal_backdrop}
      role="button"
      tabIndex={0}
      aria-modal="true"
      onClick={onClose}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
          e.preventDefault();
          onClose();
        }
      }}
    >
      <motion.div
        className={style.modal}
        initial={{ opacity: 0, y: 12, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.16, ease: "easeOut" }}
        exit={{ opacity: 0, scale: 0.95 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={style.modal_header}>
          <div>
            <h2>{t("Manage Trip")}</h2>
            <p className={style.modal_subtitle}>
              {trip.town} - {trip.supermarket}
            </p>
          </div>
          <button className={style.modal_close} onClick={onClose} aria-label={t("Close")}>X</button>
        </div>

        <div className={style.modal_content}>
          <div className={style.modal_trip_header}>
            <h3 className={style.modal_trip_title}>
              {t("Details")} <StatusBadge status={trip.status} />
            </h3>
            <span>{trip.departureOffset}</span>
          </div>

          <div className={style.modal_section}>
            <div className={style.modal_trip_details}>
              <h4 className={style.section_title}>{t("Trip Capacity")}</h4>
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
                  onAccept={(id) => onHandleOrder(trip.id, id, 'accept')}
                  onDecline={(id) => onHandleOrder(trip.id, id, 'decline')}
                />
              ))
            ) : <p className={style.empty_text}>{t("No pending orders.")}</p>}

            <h4>{t("Confirmed Orders")} ({trip.orders.length})</h4>
            {trip.orders.length > 0 ? (
              trip.orders.map((order) => (
                <OrderCard key={order.orderId} order={order} />
              ))
            ) : <p className={style.empty_text}>{t("No confirmed orders yet.")}</p>}
          </div>
        </div>
      </motion.div>
    </div>
  );
};
