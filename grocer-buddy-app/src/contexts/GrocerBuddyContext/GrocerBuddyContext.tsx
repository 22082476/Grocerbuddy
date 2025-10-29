import React, { useState, createContext, useContext } from 'react';
import GrocerBuddyController from './GrocerBuddyController';
import { Town } from './GrocerBuddyInterfaces';

interface GrocerBuddyContextProps {
    allTowns: Town[];
    updateTowns: (towns: Town[]) => void;
}

const GrocerBuddyContext = createContext<GrocerBuddyContextProps | undefined>(undefined);

export const GrocerBuddyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [allTowns, setAllTowns] = useState<Town[]>([]);

    const updateTowns = (towns: Town[]) => {
        setAllTowns(towns);
    }

    return (
        <GrocerBuddyContext.Provider value={{ allTowns, updateTowns }}>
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

