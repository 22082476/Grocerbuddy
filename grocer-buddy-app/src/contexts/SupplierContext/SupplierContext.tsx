'use client';
import React, { useState, useEffect, createContext, useContext } from 'react';
import { Town, SupplierFormData, EmptySupplierFormData, Order, SupplierTrip } from './SupplierTypes';
import { fetchTowns, postSupplierTrip, fetchUserTrips, fetchPendingTripOrders, handlePendingTripOrder, cancelAcceptedOrder } from './SupplierController';
import { useSession } from "@/contexts/SessionContext";

interface SupplierContextProps {
    allTowns: Town[];
    supplierFormData: SupplierFormData;
    updateSupplierFormData: React.Dispatch<React.SetStateAction<SupplierFormData>>;
    submitSupplierForm: (filledInForm: SupplierFormData) => Promise<boolean>;
    handlePendingOrder: (tripId: number, orderId: number, action: 'accept' | 'decline') => Promise<void>;
    handleCancelOrder: (orderId: number) => Promise<boolean>;

    anyTripsPending: boolean;
    activeTrips: any[];
    pendingOrders: { [key: string]: Order[] } | undefined;
}

const SupplierContext = createContext<SupplierContextProps | undefined>(undefined);

export const SupplierProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [allTowns, setAllTowns] = useState<Town[]>([]);
    const [supplierFormData, setSupplierFormData] = useState<SupplierFormData>(EmptySupplierFormData);
    const session = useSession();

    const [userTrips, setUserTrips] = useState<SupplierTrip[]>([]);
    const [activeTrips, setActiveTrips] = useState<SupplierTrip[]>([]);
    const [anyPendingTrips, setAnyPendingTrips] = useState<boolean>(false);
    
    const [pendingOrders, setPendingOrders] = useState<{ [key: string]: Order[] }>();

    useEffect(() => {
        const fetchTownsData = async () => {
            try {   
                const formattedTowns: Town[] = await fetchTowns();
                setAllTowns(formattedTowns);
            } catch {
                console.log("Error fetching towns data");
            }
        };
        if (allTowns.length === 0) {
            fetchTownsData();
        }
    }, []);

    const handlePendingOrder = async (tripId: number, orderId: number, action: 'accept' | 'decline') => {
        const result = await handlePendingTripOrder(orderId, action);
        if (result) {
            await fetchSupplierTrips(session.id);
        } else {
            console.log(`Failed to ${action} order ID: ${orderId}`);
        }
    };

    const handleCancelOrder = async (orderId: number) => {
        if (!session?.id) return false;
        const result = await cancelAcceptedOrder(orderId, session.id);
        if (result) {
            await fetchSupplierTrips(session.id);
        } else {
            console.log(`Failed to cancel order ID: ${orderId}`);
        }
        return result;
    };

    const fetchPendingOrders = async (trips: any[]) => {
        for (const trip of trips) {
            if (trip.status === 'Pending') {
                const tripId = trip.tripId;
                const pendingOrders = await fetchPendingTripOrders(tripId);

                setPendingOrders((prev) => ({
                    ...prev,
                    [tripId]: pendingOrders
                }));
            }
        }
    }

    useEffect(() => {
        if (activeTrips.length > 0 && anyPendingTrips) {
            fetchPendingOrders(activeTrips);
        } else {
            setPendingOrders(undefined);
        }
    }, [activeTrips, anyPendingTrips]);

    const fetchSupplierTrips = async (supplierId: number) => {
        if (!supplierId || supplierId === 0) return;

        const trips = await fetchUserTrips(supplierId);
        setUserTrips(trips);

        const validStatuses = ['Open', 'Pending', 'InProgress'];
        const filteredTrips = trips.filter((trip: any) => trip.status && validStatuses.includes(trip.status));
        setActiveTrips(filteredTrips);
        
        const pending = trips.some((trip: any) => trip.status === 'Pending');
        setAnyPendingTrips(pending);
    }

    useEffect(() => {
        if (session && session.role === 'Supplier' && session.id !== 0) {
            const userId = session.id;
            fetchSupplierTrips(userId);
        } else {
            console.log("No valid supplier session found for fetching trips.");
            setUserTrips([]);
        }
    }, [session]);

    const submitSupplierForm = async (filledInForm: SupplierFormData) => {
        if (!filledInForm || filledInForm.SupplierId === 0) return false;

        try {
            const rawPayload = filledInForm
            const response = await postSupplierTrip(rawPayload);

            return response;

        } catch (error) {
            console.error('Error submitting supplier form:', error);
            return false;
        } finally {
            await fetchSupplierTrips(filledInForm.SupplierId);
            setSupplierFormData(EmptySupplierFormData);
        }
    };

    return (
        <SupplierContext.Provider value={{ 
            allTowns,
            supplierFormData,
            updateSupplierFormData: setSupplierFormData,
            submitSupplierForm: submitSupplierForm,
            handlePendingOrder: handlePendingOrder,
            handleCancelOrder: handleCancelOrder,
            anyTripsPending: anyPendingTrips,
            activeTrips: activeTrips,
            pendingOrders: pendingOrders
        }}>
            {children}
        </SupplierContext.Provider>
    );
}

export const useSupplierContext = () => {
  const context = useContext(SupplierContext);

  if (!context) {
    throw new Error('The SupplierContext must be used within a SupplierContextProvider.');
  }
  return context;
};

