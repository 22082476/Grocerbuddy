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

export type UserProfileDto = {
  userId: number;
  profilePhotoUrl: string | null;
  displayName: string;
  townModelId: number;
  townName?: string;
  searchRadiusKm: number;
  preferredCapacity: number;
};

export type UserDto = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: "Receiver" | "Supplier";
  addressLine1?: string | null;
  addressLine2?: string | null;
  city?: string | null;
  province?: string | null;
  postalCode?: string | null;
};

export type UpdateUserProfilePayload = {
  displayName: string;
  profilePhotoUrl?: string | null;
  townModelId: number;
  searchRadiusKm: number;
  preferredCapacity: number;
};

export const fetchUserProfile = async (userId: number): Promise<UserProfileDto | null> => {
  const response = await fetch(buildApiUrl(`/api/UserProfile/${userId}`), {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error("Failed to load user profile.");
  }

  return response.json();
};

export const updateUserProfile = async (userId: number, payload: UpdateUserProfilePayload): Promise<UserProfileDto> => {
  const response = await fetch(buildApiUrl(`/api/UserProfile/${userId}`), {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const message = response.status === 404 ? "User not found." : "Unable to save profile.";
    throw new Error(message);
  }

  return response.json();
};

export const fetchUserById = async (userId: number): Promise<UserDto> => {
  const response = await fetch(buildApiUrl(`/api/User/${userId}`), {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });

  if (!response.ok) {
    throw new Error("Failed to load user.");
  }

  return response.json();
};
