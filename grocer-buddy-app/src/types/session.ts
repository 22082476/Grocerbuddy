export type SessionUser = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: "Receiver" | "Supplier";
  profile?: UserProfileSummary | null;
  address?: UserAddress | null;
};

export type UserProfileSummary = {
  displayName: string;
  townModelId: number;
  townName?: string;
};

export type UserAddress = {
  addressLine1: string | null;
  addressLine2: string | null;
  city: string | null;
  province: string | null;
  postalCode: string | null;
};
