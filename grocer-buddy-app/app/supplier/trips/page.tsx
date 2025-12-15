'use client';

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarClock, MapPin, Users } from "lucide-react";
import { useSession } from "@/contexts/SessionContext";
import { useSupplierContext } from "@/contexts/SupplierContext/SupplierContext";
import { AccentButton } from "@/components/accentButton";
import HeaderHomeButton from "@/components/homeButton/HomeButton";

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

const SupplierTripsPage = () => {
  const session = useSession();
  const supplierContext = useSupplierContext();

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

  const dashboardHref = "/supplier";
  const dashboardLabel = "Back to Homepage";

  const selectedTrip = selectedTripId ? trips.find((t) => t.id === selectedTripId) ?? null : null;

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

  const closeModal = () => {
    setSelectedTripId(null);
    setProducts([]);
    setFormError(null);
  };

  return (
    <motion.div
      className={style.page}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
    >
      <HeaderHomeButton href={dashboardHref} label={dashboardLabel} />

      <div className={style.header}>
        <div>
          <h1 className={style.title}>Active trips</h1>
          <p className={style.subtitle}>An overview of your active trips and pending orders.</p>
        </div>
      </div>

      <div className={style.list}>
    </div>
    </motion.div>
  );
};

export default SupplierTripsPage;
