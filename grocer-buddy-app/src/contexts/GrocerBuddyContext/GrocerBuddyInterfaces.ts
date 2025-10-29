
export interface Town {
    id: number;
    name: string;
}

export interface SupplierFormData {
    name: string;
    email: string; // Needs type validation for email format
    supermarket: string;
    selectedTown: Town;
    shoppingDate: Date;
}

export interface RequesterFormData {
    name: string;
    email: string; // Needs type validation for email format
    selectedTown: Town;
    shoppingRequests: string[];
}
/*
public required int Id { get; set; }
    public required string Name { get; set; }
    public required string Email { get; set; }
    public required TownModel TownModel { get; set; }
    public required string Needs { get; set; }
*/