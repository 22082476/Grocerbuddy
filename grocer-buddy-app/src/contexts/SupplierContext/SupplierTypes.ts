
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

/*
SAMPLE TRIP:
capacity
: 
largeCapacity
: 
5
mediumCapacity
: 
3
smallCapacity
: 
1
[[Prototype]]
: 
Object
orders
: 
Array(2)
0
: 
{orderId: 5, status: 'Accepted', requester: {…}, products: Array(1), townId: 3}
1
: 
{orderId: 6, status: 'Accepted', requester: {…}, products: Array(2), townId: 3}
length
: 
2
[[Prototype]]
: 
Array(0)
status
: 
"Open"
supermarket
: 
"C1000"
townModelId
: 
3
tripId
: 
1
tripOffsetDate
: 
"2025-12-18T11:47:00Z"
tripStartDate
: 
"2025-12-20T11:47:00Z"
*/

export type ProductCategory = "Small" | "Medium" | "Large";

export interface OrderProduct {
  id: number;
  name: string;
  description: string;
  category: ProductCategory;
  quantity: number;
}
export interface OrderRequester {
  id: number;
  fullName: string;
  city: string;
  addressLine1: string;
}

export interface PendingOrder {
  orderId: number;
  products: OrderProduct[];
  requester: OrderRequester;
  status: string;
}

export interface Order {
  orderId: number;
  products: OrderProduct[];
  requester: OrderRequester;
  status: string;
}

type rawCapacity = {
    smallCapacity: number;
    mediumCapacity: number;
    largeCapacity: number;
};

export interface SupplierTrip {
    tripId: number;
    supermarket: string;
    townModelId: number;
    tripStartDate: string;
    tripOffsetDate: string;
    status: string;
    capacity: rawCapacity;
    orders: Order[];
}
