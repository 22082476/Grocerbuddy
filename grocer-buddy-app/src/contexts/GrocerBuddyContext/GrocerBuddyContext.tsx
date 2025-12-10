'use client';
import React, { useState, useEffect, createContext, useContext } from 'react';
import { Town, RequesterFormData, SupplierFormData } from './GrocerBuddyInterfaces';
import { buildApiUrl } from '../../config/api';

interface GrocerBuddyContextProps {
    allTowns: Town[];

    requesterFormData: RequesterFormData | null;
    supplierFormData: SupplierFormData | null;

    updateRequesterFormData: React.Dispatch<React.SetStateAction<RequesterFormData | null>>;
    updateSupplierFormData: React.Dispatch<React.SetStateAction<SupplierFormData | null>>;

    submitRequesterForm: () => Promise<boolean>;
    submitSupplierForm: () => Promise<boolean>;
}

const GrocerBuddyContext = createContext<GrocerBuddyContextProps | undefined>(undefined);

const TOWN_ENDPOINT = '/api/TownModel';
const REQUEST_ENDPOINT = '/api/Request';
const SUPPLIER_ENDPOINT = '/api/BuddyTrip';

export const GrocerBuddyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [allTowns, setAllTowns] = useState<Town[]>([]);
    const [requesterFormData, setRequesterFormData] = useState<RequesterFormData | null>(null);
    const [supplierFormData, setSupplierFormData] = useState<SupplierFormData | null>(null);

    const initializeInitialStructures = (towns: Town[]) => {
        setAllTowns(towns);
        const defaultTown = towns.length > 0 ? towns[0] : { id: 0, name: "N/A" };
        
        setRequesterFormData({
            name: "",
            email: "",
            selectedTown: defaultTown,
            shoppingRequests: ""
        });
        setSupplierFormData({
            supplierId: 0,
            selectedTown: defaultTown,
            supermarket: "",
            shoppingDate: new Date(),
            offsetDate: new Date(),
            tripCapacity: { smallCapacity: 0, mediumCapacity: 0, largeCapacity: 0 }
        });
    }

    useEffect(() => {
        const fetchTownsData = async () => {
            const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
            if (!apiBase) {
                initializeInitialStructures([]);
                return;
            }
            try {
                const response = await fetch(buildApiUrl(TOWN_ENDPOINT), {
                    method: 'GET',
                    headers: { 'Content-Type': 'application/json' },
                });
                
                if (!response.ok) {
                    throw new Error("Failed to fetch towns");
                }
                    
                const townsData = await response.json();
                
                const formattedTowns: Town[] = townsData.map((town: any) => ({
                    id: town.id,
                    name: town.townName,
                }));

                initializeInitialStructures(formattedTowns);
            } catch {
                initializeInitialStructures([]);
            }
        };

        fetchTownsData();
    }, []);

    const formatSupplierFormData = (data: SupplierFormData) => {
        const formattedData = {
            SupplierId: data.supplierId,
            TownModelId: data.selectedTown.id,
            Supermarket: data.supermarket,
            TripOffsetDate: data.offsetDate.toISOString(),
            TripStartDate: data.shoppingDate.toISOString(),
            Capacity: {
                SmallCapacity: data.tripCapacity.smallCapacity,
                MediumCapacity: data.tripCapacity.mediumCapacity,
                LargeCapacity: data.tripCapacity.largeCapacity
            }
        };
        return formattedData;
    }

    const formatRequesterFormData = (data: RequesterFormData) => {
        const formattedData = {
            Name: data.name,
            Email: data.email,
            TownModelId: data.selectedTown.id,
            TownModel: {
                Id: data.selectedTown.id,
                TownName: data.selectedTown.name
            },
            Needs: data.shoppingRequests
        };
        return formattedData;
    }

    const submitRequesterForm = async () => {
        if (!requesterFormData) return false;

        const payload = formatRequesterFormData(requesterFormData);
        try {
            const response = await fetch(buildApiUrl(REQUEST_ENDPOINT), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            if (response.ok) {
                return true;
            } else {
                console.error('Failed to submit requester form');
                return false;
            }
        } catch (error) {
            console.error('Error submitting requester form:', error);
            return false;
        }
    };

    const submitSupplierForm = async () => {
        if (!supplierFormData) return false;

        const payload = formatSupplierFormData(supplierFormData);
        try {
            const response = await fetch(buildApiUrl(SUPPLIER_ENDPOINT), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            if (response.ok) {
                return true;
            } else {
                console.error('Failed to submit supplier form');
                return false;
            }
        } catch (error) {
            console.error('Error submitting supplier form:', error);
            return false;
        }
    };

    return (
        <GrocerBuddyContext.Provider value={{ 
            allTowns,
            requesterFormData,
            supplierFormData,
            updateRequesterFormData: setRequesterFormData,
            updateSupplierFormData: setSupplierFormData,
            submitRequesterForm: submitRequesterForm,
            submitSupplierForm: submitSupplierForm
        }}>
            {children}
        </GrocerBuddyContext.Provider>
    );
}

export const useGrocerBuddyContext = () => {
  const context = useContext(GrocerBuddyContext);
  if (!context) {
    throw new Error('The GrocerBuddyContext must be used within a GrocerBuddyProvider.');
  }
  return context;
};

