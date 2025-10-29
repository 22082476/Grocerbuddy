import React, { useEffect } from 'react';
import { useGrocerBuddyContext } from './GrocerBuddyContext';
import { Town } from './GrocerBuddyInterfaces';

const GrocerBuddyController = () => {
    const { initializeInitialStructures } = useGrocerBuddyContext();

    useEffect(() => {
        const fetchTownsData = async () => {
            // Replace with your actual API endpoint
            const response = await fetch(
                'http://localhost:5083/api/TownModel',
                {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                }
            );
            const townsData = await response.json();
            
            const formattedTowns: Town[] = townsData.map((town: any) => ({
                id: town.id,
                name: town.townName,
            }));

            initializeInitialStructures(formattedTowns);
        };

        fetchTownsData();
    }, []);

    return null;
}

export default GrocerBuddyController;
