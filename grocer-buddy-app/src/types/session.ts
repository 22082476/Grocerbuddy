export type SessionUser = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: "Receiver" | "Supplier";
};
