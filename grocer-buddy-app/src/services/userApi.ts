import { buildApiUrl } from "../config/api";

// register payload sent to /api/User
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

// login payload sent to /api/User/login
export type LoginPayload = {
  Email: string;
  Password: string;
};

// response from /api/User/login
export type LoginResponse = {
  Id: number;
  FirstName: string;
  LastName: string;
  Email: string;
  Role: "Receiver" | "Supplier";
};

// response from /api/User/:id
export type UserDto = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: "Receiver" | "Supplier";
  addressLine1: string | null;
  addressLine2: string | null;
  city: string | null;
  province: string | null;
  postalCode: string | null;
};

// update payload for /api/User/:id
export type UpdateUserPayload = {
  firstName?: string;
  lastName?: string;
  addressLine1?: string | null;
  addressLine2?: string | null;
  city?: string | null;
  province?: string | null;
  postalCode?: string | null;
};

// response from /api/UserProfile/:id
export type UserProfileDto = {
  userId: number;
  displayName: string;
  townModelId: number;
  townName?: string;
};

// update payload for /api/UserProfile/:id
export type UpdateUserProfilePayload = {
  displayName: string;
  townModelId: number;
};

const jsonHeaders = { "Content-Type": "application/json" };

const normalizeUser = (raw: any): UserDto => ({
  id: raw.id ?? raw.Id ?? 0,
  firstName: raw.firstName ?? raw.FirstName ?? "",
  lastName: raw.lastName ?? raw.LastName ?? "",
  email: raw.email ?? raw.Email ?? "",
  role: raw.role ?? raw.Role ?? "Receiver",
  addressLine1: raw.addressLine1 ?? raw.AddressLine1 ?? null,
  addressLine2: raw.addressLine2 ?? raw.AddressLine2 ?? null,
  city: raw.city ?? raw.City ?? null,
  province: raw.province ?? raw.Province ?? null,
  postalCode: raw.postalCode ?? raw.PostalCode ?? null,
});

const normalizeProfile = (raw: any): UserProfileDto => ({
  userId: raw.userId ?? raw.UserId ?? 0,
  displayName: raw.displayName ?? raw.DisplayName ?? "",
  townModelId: raw.townModelId ?? raw.TownModelId ?? 0,
  townName: raw.townName ?? raw.TownName ?? "",
});

export const createUser = async (payload: CreateUserPayload): Promise<void> => {
  const response = await fetch(buildApiUrl("/api/User"), {
    method: "POST",
    headers: jsonHeaders,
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
    headers: jsonHeaders,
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

export const fetchUserById = async (userId: number): Promise<UserDto> => {
  const response = await fetch(buildApiUrl(`/api/User/${userId}`), {
    method: "GET",
    headers: jsonHeaders,
  });

  if (!response.ok) {
    const message = response.status === 404 ? "User not found." : "Failed to load user.";
    throw new Error(message);
  }

  const raw = await response.json();
  return normalizeUser(raw);
};

export const updateUser = async (userId: number, payload: UpdateUserPayload): Promise<UserDto> => {
  const response = await fetch(buildApiUrl(`/api/User/${userId}`), {
    method: "PUT",
    headers: jsonHeaders,
    body: JSON.stringify({
      FirstName: payload.firstName,
      LastName: payload.lastName,
      AddressLine1: payload.addressLine1,
      AddressLine2: payload.addressLine2,
      City: payload.city,
      Province: payload.province,
      PostalCode: payload.postalCode,
    }),
  });

  if (!response.ok) {
    const message =
      response.status === 400
        ? "Some account details look invalid. Please fix and try again."
        : response.status === 404
          ? "User not found."
          : "Unable to update account right now.";
    throw new Error(message);
  }

  const raw = await response.json();
  return normalizeUser(raw);
};

export const fetchUserProfile = async (userId: number): Promise<UserProfileDto | null> => {
  const response = await fetch(buildApiUrl(`/api/UserProfile/${userId}`), {
    method: "GET",
    headers: jsonHeaders,
  });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error("Failed to load profile.");
  }

  const raw = await response.json();
  return normalizeProfile(raw);
};

export const updateUserProfile = async (
  userId: number,
  payload: UpdateUserProfilePayload
): Promise<UserProfileDto> => {
  const response = await fetch(buildApiUrl(`/api/UserProfile/${userId}`), {
    method: "PUT",
    headers: jsonHeaders,
    body: JSON.stringify({
      DisplayName: payload.displayName,
      TownModelId: payload.townModelId,
    }),
  });

  if (!response.ok) {
    const message =
      response.status === 400
        ? "Some profile details look invalid. Please check and try again."
        : response.status === 404
          ? "Profile not found."
          : "Unable to update profile right now.";
    throw new Error(message);
  }

  const raw = await response.json();
  return normalizeProfile(raw);
};
