import React, { useState, useEffect, createContext, useContext } from 'react';
import { Town, RequesterFormData, SupplierFormData } from './GrocerBuddyInterfaces';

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
            name: "",
            email: "",
            selectedTown: defaultTown,
            supermarket: "",
            shoppingDate: new Date()
        });
    }

    useEffect(() => {
        const fetchTownsData = async () => {
            try {
                const response = await fetch(
                    'http://localhost:5083/api/TownModel',
                    {
                        method: 'GET',
                        headers: { 'Content-Type': 'application/json' },
                    }
                );
                
                if (!response.ok) {
                    throw new Error("Failed to fetch towns");
                }
                    
                const townsData = await response.json();
                
                const formattedTowns: Town[] = townsData.map((town: any) => ({
                    id: town.id,
                    name: town.townName,
                }));

                initializeInitialStructures(formattedTowns);
            } catch (error) {
                console.error("Error fetching towns:", error);
                initializeInitialStructures([]);
            }
        };

        fetchTownsData();
    }, []);

    const formatSupplierFormData = (data: SupplierFormData) => {
        const formattedData = {
            Name: data.name,
            Email: data.email,
            TownModelId: data.selectedTown.id,
            TownModel: {
                Id: data.selectedTown.id,
                TownName: data.selectedTown.name
            },
            Supermarket: data.supermarket,
            RequestedDateTime: data.shoppingDate.toISOString()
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
        if (!requesterFormData) return false; // Safety check

        const payload = formatRequesterFormData(requesterFormData);
        try {
            const response = await fetch('http://localhost:5083/api/Request', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            if (response.ok) {
                console.log('Requester form submitted successfully');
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
        if (!supplierFormData) return false; // Safety check

        const payload = formatSupplierFormData(supplierFormData);
        try {
            const response = await fetch('http://localhost:5083/api/Supplier', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            if (response.ok) {
                console.log('Supplier form submitted successfully');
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

