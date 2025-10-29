import React, { useState, createContext, useContext } from 'react';
import GrocerBuddyController from './GrocerBuddyController';
import { Town, RequesterFormData, SupplierFormData } from './GrocerBuddyInterfaces';

interface GrocerBuddyContextProps {
    allTowns: Town[];
    initializeInitialStructures: (towns: Town[]) => void;

    requesterFormData?: RequesterFormData;
    supplierFormData?: SupplierFormData;
    updateRequesterFormData: (data: RequesterFormData) => void;
    updateSupplierFormData: (data: SupplierFormData) => void;

    submitRequesterForm: () => Promise<boolean>;
    submitSupplierForm: () => Promise<boolean>;
}

const GrocerBuddyContext = createContext<GrocerBuddyContextProps | undefined>(undefined);

export const GrocerBuddyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [allTowns, setAllTowns] = useState<Town[]>([]);
    const [requesterFormData, setRequesterFormData] = useState<RequesterFormData>();
    const [supplierFormData, setSupplierFormData] = useState<SupplierFormData>();

    const initializeInitialStructures = (towns: Town[]) => {
        setAllTowns(towns);
        const defaultTown = towns[0]
        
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
        const payload = formatRequesterFormData(requesterFormData as RequesterFormData);
        // Implementation for submitting requester form data
        const response = await fetch('http://localhost:5083/api/Request', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
        });
        if (!response.ok) {
            throw new Error('Failed to submit requester form');
        } else {
            console.log('Requester form submitted successfully');
            return true;
        }
    };

    const submitSupplierForm = async () => {
        // Implementation for submitting supplier form data
        const payload = formatSupplierFormData(supplierFormData as SupplierFormData);

        const response = await fetch('http://localhost:5083/api/Supplier', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
        });
        if (!response.ok) {
            throw new Error('Failed to submit requester form');
        } else {
            console.log('Requester form submitted successfully');
            return true;
        }
    };

    return (
        <GrocerBuddyContext.Provider value={{ 
            allTowns, 
            initializeInitialStructures,
            requesterFormData,
            supplierFormData,
            updateRequesterFormData: setRequesterFormData,
            updateSupplierFormData: setSupplierFormData,
            submitRequesterForm: submitRequesterForm,
            submitSupplierForm: submitSupplierForm
        }}>
            {children}
            <GrocerBuddyController />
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

