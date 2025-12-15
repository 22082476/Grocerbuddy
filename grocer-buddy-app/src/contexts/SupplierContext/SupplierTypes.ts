
export interface Town {
    id: number;
    name: string;
}

export interface SupplierTripCapacity {
    SmallCapacity: number;
    MediumCapacity: number;
    LargeCapacity: number;
}

export interface SupplierFormData {
    SupplierId: number;
    Supermarket: string;
    TownModelId: number;
    TripStartDate: Date;
    TripOffsetDate: Date;
    Capacity: SupplierTripCapacity;
}
export const EmptySupplierFormData: SupplierFormData = {
    SupplierId: 0,
    Supermarket: "",
    TownModelId: 0,
    TripStartDate: new Date(),
    TripOffsetDate: new Date(),
    Capacity: { SmallCapacity: 0, MediumCapacity: 0, LargeCapacity: 0 }
};