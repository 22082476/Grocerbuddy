'use client';

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { useSession } from "@/contexts/SessionContext";
import HeaderHomeButton from "@/components/homeButton/HomeButton";
import style from "./open-orders.module.css";
import { buildApiUrl } from "@/config/api";
import useSWR, { mutate } from "swr";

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

// Fetcher for SWR
const fetcher = (url: string) => fetch(buildApiUrl(url)).then(res => {
    if (!res.ok) throw new Error("Failed to fetch");
    return res.json();
});

const OpenOrdersPage = () => {
    const { t } = useTranslation();
    const session = useSession();

    // SWR Hooks for real-time data
    const { data: orders, error: ordersError, isLoading: ordersLoading } = useSWR<OpenOrder[]>(
        session.id ? "/api/Order/open" : null,
        fetcher,
        { refreshInterval: 5000 } // Poll every 5 seconds
    );

    const { data: trips, error: tripsError } = useSWR<SupplierTrip[]>(
        session.id ? `/api/Trip/supplier/${session.id}` : null,
        fetcher
    );

    const activeTrips = trips?.filter(trip => {
        const tripDate = new Date(trip.tripStartDate);
        return tripDate > new Date() && (trip.status === "Open" || trip.status === "Pending");
    }) || [];

    const [actionLoading, setActionLoading] = useState<number | null>(null);

    // Modal state
    const [selectedOrder, setSelectedOrder] = useState<OpenOrder | null>(null);
    const [showModal, setShowModal] = useState(false);

    const handleAcceptClick = (order: OpenOrder) => {
        const matchingTrips = activeTrips.filter(t => t.townModelId === order.townModelId);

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

        // Optimistic update: Remove the order from the local cache immediately
        const previousOrders = orders;
        mutate(
            "/api/Order/open",
            (currentOrders: OpenOrder[] | undefined) => currentOrders?.filter(o => o.orderId !== orderId),
            false // Don't revalidate immediately
        );

        try {
            const res = await fetch(buildApiUrl(`/api/Order/assign/${orderId}`), {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ tripId })
            });

            if (!res.ok) {
                throw new Error(t("Failed to accept order."));
                // Revert on error
                mutate("/api/Order/open", previousOrders, true);
            } else {
                // Success: Revalidate to match server state (and update trips if needed)
                mutate("/api/Order/open");
                mutate(`/api/Trip/supplier/${session.id}`); // Update trips to show new accepted order count if applicable
            }

            setShowModal(false);
            setSelectedOrder(null);
        } catch (err) {
            alert(t("Something went wrong. Please try again."));
            mutate("/api/Order/open", previousOrders, true);
        } finally {
            setActionLoading(null);
        }
    };

    const loading = ordersLoading;
    const error = ordersError ? t("Could not load open orders.") : null;
    const ordersList = orders || [];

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

            {!loading && ordersList.length === 0 && !error && (
                <div className={style.empty}>
                    <h3>{t("No open orders right now")}</h3>
                    <p>{t("Check back later!")}</p>
                </div>
            )}

            <div className={style.list}>
                {ordersList.map(order => (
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
                            {activeTrips.filter(t => t.townModelId === selectedOrder.townModelId).map(trip => (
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
