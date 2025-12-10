
export interface Town {
    id: number;
    name: string;
}

export interface SupplierTripCapacity {
    smallCapacity: number;
    mediumCapacity: number;
    largeCapacity: number;
}

export interface SupplierFormData {
    supplierId: number;
    supermarket: string;
    selectedTown: Town;
    shoppingDate: Date;
    offsetDate: Date;
    tripCapacity: SupplierTripCapacity;
}

export interface RequesterFormData {
    name: string;
    email: string; // Needs type validation for email format
    selectedTown: Town;
    shoppingRequests: string;
}
/*
public required int Id { get; set; }
    public required string Name { get; set; }
    public required string Email { get; set; }
    public required TownModel TownModel { get; set; }
    public required string Needs { get; set; }
*/