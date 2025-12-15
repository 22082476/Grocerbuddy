'use client';
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarClock, MapPin, Package, AlertCircle } from "lucide-react";
import { useSession } from "@/contexts/SessionContext";
import { useSupplierContext } from "@/contexts/SupplierContext/SupplierContext";
import { AccentButton } from "@/components/accentButton";
import HeaderHomeButton from "@/components/homeButton/HomeButton";

import style from "./trips.module.css";

type ProductCategory = "Small" | "Medium" | "Large";

type order = {
  id: number;
  status: string;
  products: {
    id: string;
    name: string;
    description: string;
    category: ProductCategory;
    quantity: number;
  }[];
}

type TripCard = {
  id: number;
  town: string;
  supermarket: string;
  status: string;
  departureOffset: string;
  departure: string;
  capacity: Record<"small" | "medium" | "large", number>;
  remaining: Record<"small" | "medium" | "large", number>;
  orders: order[];
};

const allStatuses = ["Open", "Pending", "InProgress", "Closed", "Cancelled"];

const StatusBadge = ({ status }: { status: string }) => {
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
  return <span className={`${style.badge} ${getStatusStyle(status)}`}>{status}</span>;
};

const CapacityBar = ({ label, total, remaining }: { label: string, total: number, remaining: number }) => {
  const used = total - remaining;
  const percentage = total > 0 ? (used / total) * 100 : 0;
  
  return (
    <div className={style.capacity_row}>
      <div className={style.capacity_labels}>
        <span className={style.cap_label}>{label}</span>
        <span className={style.cap_value}>{used} / {total}</span>
      </div>
      <div className={style.progress_bg}>
        <div 
          className={style.progress_fill} 
          style={{ width: `${percentage}%`, backgroundColor: percentage > 90 ? '#ef4444' : '#3b82f6' }} 
        />
      </div>
    </div>
  );
};

const SupplierTripsPage = () => {
  const session = useSession();
  const { allTowns, activeTrips } = useSupplierContext();
  const [activeFilters, setActiveFilters] = useState<string[]>([...allStatuses]);
  const [selectedTripId, setSelectedTripId] = useState<number | null>(null);

  const [trips, setTrips] = useState<TripCard[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const dashboardHref = "/supplier";
  const dashboardLabel = "Back to Homepage";

  // Optimized Data Derivation (No useEffect needed)
  const formattedTrips = useMemo(() => {
    if (!activeTrips || !allTowns) return [];

    return activeTrips.map((trip: any): TripCard => {
      const currentTrip: TripCard = {
        id: trip.id,
        town: allTowns.find((town) => town.id === trip.townModelId)?.name || "Unknown Town",
        supermarket: trip.supermarket,
        status: trip.status,
        // departure offet formatting includes the time
        departureOffset: `Closing time: ${new Date(trip.tripOffsetDate).toLocaleString('en-US', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}`,
        departure: new Date(trip.tripStartDate).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' }),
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
      };

      console.log("Trip before usage calculation:", currentTrip);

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
  }, [activeTrips, allTowns]);

  // Filter Logic
  const filteredTrips = useMemo(() => {
    return formattedTrips.filter((trip) => activeFilters.includes(trip.status));
  }, [formattedTrips, activeFilters]);

  const toggleFilter = (status: string) => {
    setActiveFilters(prev => 
      prev.includes(status) ? prev.filter(s => s !== status) : [...prev, status]
    );
  };

  useEffect(() => {
    console.log("Filtered Trips:", filteredTrips);
  }, [filteredTrips]);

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
          <h1 className={style.title}>Active trips</h1>
          <p className={style.subtitle}>An overview of your personal trips.</p>
        </div>

        <div className={style.filters_wrapper}>
          <span className={style.filter_label}>Filter by status:</span>
          <div className={style.filters}>
            {allStatuses.map((status) => (
              <button
                key={status}
                className={`${style.filter_button} ${activeFilters.includes(status) ? style.active : ""}`}
                onClick={() => toggleFilter(status)}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className={style.grid_container}>
        <AnimatePresence mode="popLayout">
          {filteredTrips.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              className={style.empty_state}
            >
              <AlertCircle size={48} className={style.empty_icon} />
              <h3>No trips found</h3>
              <p>Adjust your filters or create a new trip to get started.</p>
            </motion.div>
          ) : (
            filteredTrips.map((trip) => (
              <motion.div
                layout
                key={trip.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className={style.card}
              >
                {/* Card Header */}
                <div className={style.card_header}>
                  <div className={style.town_group}>
                    <MapPin size={18} className={style.icon_accent} />
                    <span className={style.town_name}>{trip.town}</span>
                    <span className={style.town_name}> - {trip.supermarket}</span>
                  </div>
                  <StatusBadge status={trip.status} />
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
                      <Package size={14} /> <span>Load Capacity</span>
                    </div>
                    <CapacityBar label="Small" total={trip.capacity.small} remaining={trip.remaining.small} />
                    <CapacityBar label="Medium" total={trip.capacity.medium} remaining={trip.remaining.medium} />
                    <CapacityBar label="Large" total={trip.capacity.large} remaining={trip.remaining.large} />
                  </div>
                </div>

                {/* Card Footer */}
                <div className={style.card_footer}>
                  <AccentButton
                    onClick={() => setSelectedTripId(trip.id)}
                    icon={<CalendarClock size={16} />}
                    // Assuming AccentButton accepts className or style, otherwise wrap it
                    style={{ width: '100%' }}
                  >
                    Manage Orders ({trip.orders.length})
                  </AccentButton>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default SupplierTripsPage;
