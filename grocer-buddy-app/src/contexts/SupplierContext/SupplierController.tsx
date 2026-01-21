'use client';
import React, { useState, useEffect, createContext, useContext } from 'react';
import { Town, SupplierFormData, EmptySupplierFormData } from './SupplierTypes';
import { buildApiUrl } from '../../config/api';

const TOWN_ENDPOINT = '/api/TownModel';
const BASE_TRIPS_ENDPOINT = '/api/Trip';
const BASE_ORDER_ENDPOINT = '/api/Order';

export const fetchTowns = async (): Promise<Town[]> => {
    try {
        const response = await fetch(buildApiUrl(TOWN_ENDPOINT), {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
        });
        if (!response.ok) {
            throw new Error("Failed to fetch towns");
        }
        const townsData = await response.json();

        return townsData.map((town: any) => ({
            id: town.id,
            name: town.townName,
        }));
    } catch {
        console.log("Error fetching towns data");
        return [];
    }
};

export const postSupplierTrip = async (formData: SupplierFormData): Promise<boolean> => {
    try {
        const createEndpoint = `${BASE_TRIPS_ENDPOINT}/create`;

        const response = await fetch(buildApiUrl(createEndpoint), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                SupplierId: formData.SupplierId,
                Supermarket: formData.Supermarket,
                TownModelId: formData.TownModelId,
                TripStartDate: formData.TripStartDate.toISOString(),
                TripOffsetDate: formData.TripOffsetDate.toISOString(),
                Capacity: formData.Capacity
            }),
        });
        return response.ok;
    } catch {
        console.log("Error submitting supplier trip");
        return false;
    }
};

export const fetchUserTrips = async (supplierId: number): Promise<any[]> => {
    try {
        const fetchEndpoint = `${BASE_TRIPS_ENDPOINT}/supplier/${supplierId}`;

        const response = await fetch(buildApiUrl(fetchEndpoint), {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
        });
        if (!response.ok) {
            throw new Error("Failed to fetch user trips");
        }

        const tripsData = await response.json();
        console.log("Fetched user trips:", tripsData);

        return tripsData;
    } catch {
        console.log("Error fetching user trips");
        return [];
    }
};

export const fetchPendingTripOrders = async (tripId: number): Promise<any[]> => {
    try {
        const fetchEndpoint = `${BASE_ORDER_ENDPOINT}/trip/${tripId}`;
        const response = await fetch(buildApiUrl(fetchEndpoint), {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
        });
        if (!response.ok) {
            throw new Error("Failed to fetch trip orders");
        }
        const ordersData = await response.json();
        return ordersData;
    } catch {
        console.log(`Error fetching orders for trip ID: ${tripId}`);
        return [];
    }
};

export const handlePendingTripOrder = async (orderId: number, action: 'accept' | 'decline'): Promise<boolean> => {
    try {
        const endpoint = `${BASE_ORDER_ENDPOINT}/${action}/${orderId}`; 
        const response = await fetch(buildApiUrl(endpoint), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
        });
        return response.ok;
    } catch {
        console.log(`Error ${action}ing order ID: ${orderId}`);
        return false;
    }
};

export const cancelAcceptedOrder = async (orderId: number, supplierId: number): Promise<boolean> => {
    try {
        const endpoint = `${BASE_ORDER_ENDPOINT}/cancel/${orderId}?supplierId=${supplierId}`;
        const response = await fetch(buildApiUrl(endpoint), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
        });
        return response.ok;
    } catch {
        console.log(`Error canceling order ID: ${orderId}`);
        return false;
    }
};

export const cancelTrip = async (tripId: number, supplierId: number): Promise<boolean> => {
    try {
        const endpoint = `${BASE_TRIPS_ENDPOINT}/${tripId}/cancel?supplierId=${supplierId}`;
        const response = await fetch(buildApiUrl(endpoint), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
        });
        return response.ok;
    } catch {
        console.log(`Error canceling trip ID: ${tripId}`);
        return false;
    }
};
