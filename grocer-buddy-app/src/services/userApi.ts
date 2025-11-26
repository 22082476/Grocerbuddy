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

export type LoginPayload = {
  Email: string;
  Password: string;
};

export type LoginResponse = {
  Id: number;
  FirstName: string;
  LastName: string;
  Email: string;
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

export const loginUser = async (payload: LoginPayload): Promise<LoginResponse> => {
  const response = await fetch(buildApiUrl("/api/User/login"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (response.status === 401) {
    throw new Error("Invalid email or password.");
  }

  if (!response.ok) {
    throw new Error("Unable to login right now. Please try again.");
  }

  return response.json() as Promise<LoginResponse>;
};
