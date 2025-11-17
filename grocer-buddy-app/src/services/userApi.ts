import { buildApiUrl } from "../config/api";

export type CreateUserPayload = {
  FirstName: string;
  LastName: string;
  Email: string;
  AddressLine1: string;
  AddressLine2: string | null;
  City: string;
  Province: string;
  PostalCode: string;
  Role: "Receiver" | "Supplier";
};

export const createUser = async (payload: CreateUserPayload): Promise<void> => {
  const response = await fetch(buildApiUrl("/api/User"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const message = response.status === 409 ? "User with this email already exists." : "Failed to register.";
    throw new Error(message);
  }
};
