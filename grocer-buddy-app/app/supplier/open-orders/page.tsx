'use client';

import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { useSession } from "@/contexts/SessionContext";
import HeaderHomeButton from "@/components/homeButton/HomeButton";
import style from "./open-orders.module.css";
import { buildApiUrl } from "@/config/api";
import { useRouter } from "next/navigation";

// Types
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
    townModelId: number;
    status: string;
};

const OpenOrdersPage = () => {
    const { t } = useTranslation();
    const session = useSession();
    const router = useRouter();

    const [orders, setOrders] = useState<OpenOrder[]>([]);
    const [trips, setTrips] = useState<SupplierTrip[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [actionLoading, setActionLoading] = useState<number | null>(null);

    // Modal state
    const [selectedOrder, setSelectedOrder] = useState<OpenOrder | null>(null);
    const [showModal, setShowModal] = useState(false);

    useEffect(() => {
        if (session.id) {
            loadData();
        }
    }, [session.id]);

    const loadData = async () => {
        setLoading(true);
        setError(null);
        try {
            const [ordersRes, tripsRes] = await Promise.all([
                fetch(buildApiUrl("/api/Order/open")),
                fetch(buildApiUrl(`/api/Trip/supplier/${session.id}`))
            ]);

            if (!ordersRes.ok || !tripsRes.ok) {
                throw new Error(t("Failed to load data."));
            }

            const ordersData = await ordersRes.json();
            const tripsData = await tripsRes.json();

            const activeTrips = tripsData.filter((trip: SupplierTrip) => {
                const tripDate = new Date(trip.tripStartDate);
                return tripDate > new Date() && (trip.status === "Open" || trip.status === "Pending");
            });

            setOrders(ordersData);
            setTrips(activeTrips);
        } catch (err) {
            console.error(err);
            setError(t("Could not load open orders."));
        } finally {
            setLoading(false);
        }
    };

    const handleAcceptClick = (order: OpenOrder) => {
        const matchingTrips = trips.filter(t => t.townModelId === order.townModelId);

        if (matchingTrips.length === 0) {
            alert(t("You don't have any active trips for this town. Please create a trip first."));
            return;
        }

        if (matchingTrips.length === 1) {
            assignOrder(order.orderId, matchingTrips[0].tripId);
        } else {
            setSelectedOrder(order);
            setShowModal(true);
        }
    };

    const assignOrder = async (orderId: number, tripId: number) => {
        setActionLoading(orderId);
        try {
            const res = await fetch(buildApiUrl(`/api/Order/assign/${orderId}`), {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ tripId })
            });

            if (!res.ok) {
                throw new Error(t("Failed to accept order."));
            }

            setOrders(prev => prev.filter(o => o.orderId !== orderId));
            setShowModal(false);
            setSelectedOrder(null);
        } catch (err) {
            alert(t("Something went wrong. Please try again."));
        } finally {
            setActionLoading(null);
        }
    };

    return (
        <motion.div
            className={style.page}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
        >
            <HeaderHomeButton href="/supplier" label={t("Back to dashboard")} />

            <div className={style.header}>
                <h1 className={style.title}>{t("Open Orders")}</h1>
                <p className={style.subtitle}>{t("Neighbors in your area looking for a buddy.")}</p>
            </div>

            {loading && <div className={style.empty}>{t("Loading open orders...")}</div>}
            {error && <div className={style.error}>{error}</div>}

            {!loading && orders.length === 0 && !error && (
                <div className={style.empty}>
                    <h3>{t("No open orders right now")}</h3>
                    <p>{t("Check back later!")}</p>
                </div>
            )}

            <div className={style.list}>
                {orders.map(order => (
                    <motion.div key={order.orderId} className={style.card} layout>
                        <div className={style.cardHeader}>
                            <h3>{order.requesterName}</h3>
                            <span className={style.location}>{order.location}</span>
                        </div>

                        <div className={style.productList}>
                            {order.products.map(p => (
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

            {showModal && selectedOrder && (
                <div className={style.modalOverlay} onClick={() => setShowModal(false)} role="dialog" aria-modal="true">
                    <div className={style.modal} onClick={e => e.stopPropagation()}>
                        <div>
                            <h3>{t("Select a Trip")}</h3>
                            <p>{t("Which trip do you want to assign this order to?")}</p>
                        </div>

                        <div className={style.tripList}>
                            {trips.filter(t => t.townModelId === selectedOrder.townModelId).map(trip => (
                                <button
                                    key={trip.tripId}
                                    className={style.tripBtn}
                                    onClick={() => assignOrder(selectedOrder.orderId, trip.tripId)}
                                >
                                    <span>{new Date(trip.tripStartDate).toLocaleDateString()}</span>
                                    <span>{new Date(trip.tripStartDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                </button>
                            ))}
                        </div>

                        <button className={style.closeBtn} onClick={() => setShowModal(false)}>{t("Cancel")}</button>
                    </div>
                </div>
            )}
        </motion.div>
    );
};

export default OpenOrdersPage;
