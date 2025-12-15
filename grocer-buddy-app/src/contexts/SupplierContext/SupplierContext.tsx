'use client';
import React, { useState, useEffect, createContext, useContext } from 'react';
import { Town, SupplierFormData, EmptySupplierFormData } from './SupplierTypes';
import { fetchTowns, postSupplierTrip, fetchUserTrips } from './SupplierController';
import { useSession } from "@/contexts/SessionContext";

interface SupplierContextProps {
    allTowns: Town[];
    supplierFormData: SupplierFormData;
    updateSupplierFormData: React.Dispatch<React.SetStateAction<SupplierFormData>>;
    submitSupplierForm: (filledInForm: SupplierFormData) => Promise<boolean>;

    anyTripsPending: boolean;
    activeTrips: any[];
}

const SupplierContext = createContext<SupplierContextProps | undefined>(undefined);

export const SupplierProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [allTowns, setAllTowns] = useState<Town[]>([]);
    const [supplierFormData, setSupplierFormData] = useState<SupplierFormData>(EmptySupplierFormData);
    const [validUser, setValidUser] = useState<boolean>(false);
    const session = useSession();

    const [userTrips, setUserTrips] = useState<any[]>([]);
    const [activeTrips, setActiveTrips] = useState<any[]>([]);
    const [anyPendingTrips, setAnyPendingTrips] = useState<boolean>(false);
    const [pendingOrders, setPendingOrders] = useState<any[]>([]);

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

    useEffect(() => {
        const checkUserSession = async () => {
            if (session && session.role === 'Supplier') {
                setValidUser(true);
            } else {
                setValidUser(false);
            }
        }

        checkUserSession();
    }, [session]);

    const fetchSupplierTrips = async (supplierId: number) => {
        if (!supplierId || supplierId === 0) return;

        const trips = await fetchUserTrips(supplierId);
        setUserTrips(trips);

        const validStatuses = ['Open', 'Pending'];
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
            anyTripsPending: anyPendingTrips,
            activeTrips: activeTrips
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

