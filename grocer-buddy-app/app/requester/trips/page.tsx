'use client';

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { CalendarClock, MapPin, Users } from "lucide-react";
import { useSession } from "@/contexts/SessionContext";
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

const trips: TripCard[] = [
  {
    id: 1001,
    buddy: "Sophie S.",
    town: "Rotterdam",
    departure: "2025-01-10T09:00:00Z",
    remaining: { small: 3, medium: 2, large: 1 },
  },
  {
    id: 1002,
    buddy: "Marco M.",
    town: "Amsterdam",
    departure: "2025-01-12T14:00:00Z",
    remaining: { small: 2, medium: 1, large: 1 },
  },
  {
    id: 1003,
    buddy: "Nina N.",
    town: "Den Haag",
    departure: "2025-01-15T08:30:00Z",
    remaining: { small: 4, medium: 2, large: 0 },
  },
];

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

  const uniqueTowns = useMemo(() => Array.from(new Set(trips.map((t) => t.town))), []);

  const filteredTrips = useMemo(() => {
    return trips
      .filter((trip) => !townFilter || trip.town === townFilter)
      .sort((a, b) => new Date(a.departure).getTime() - new Date(b.departure).getTime());
  }, [townFilter]);

  const dashboardHref = session.role === "Supplier" ? "/supplier" : "/requester";
  const dashboardLabel = session.role === "Supplier" ? "Back to supplier dashboard" : "Back to receiver dashboard";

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
                <AccentButton className={style.accept_action}>Accept</AccentButton>
              </div>
            </div>
          </div>
        ))}

        {filteredTrips.length === 0 && <div className={style.empty}>No trips match your filters.</div>}
      </div>
    </motion.div>
  );
};

export default TripsPage;
