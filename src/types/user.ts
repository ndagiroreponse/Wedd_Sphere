export interface User {
  id: string;
  name: string;
  email: string;
  role: "CUSTOMER" | "VENDOR" | "ADMIN";
  createdAt: Date;
  updatedAt: Date;
}
