import React, { useEffect } from 'react';
import { useGrocerBuddyContext } from './GrocerBuddyContext';
import { Town } from './GrocerBuddyInterfaces';

const GrocerBuddyController = () => {
    const { updateTowns } = useGrocerBuddyContext();

    useEffect(() => {
        const fetchTownsData = async () => {
            const response = await fetch('/api/towns');
            const townsData = await response.json();
            console.log('Fetched towns data:', townsData);
            
            const formattedTowns: Town[] = townsData.map((town: any) => ({
                id: town.id,
                name: town.name,
            }));

            updateTowns(formattedTowns);
        };

        fetchTownsData();
    }, []);

    return null;
}

export default GrocerBuddyController;
