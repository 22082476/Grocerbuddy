import { buildApiUrl } from "../config/api";

export type CreateUserPayload = {
  FirstName: string;
  LastName: string;
  Email: string;
  Password: string;
  Role: "Receiver" | "Supplier";
  AddressLine1?: string | null;
  AddressLine2?: string | null;
  City?: string | null;
  Province?: string | null;
  PostalCode?: string | null;
  ConsentVersion: string;
  ConsentAt: string;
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
