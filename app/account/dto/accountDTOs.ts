import { AccountType } from "@/lib/constants";

export interface AccountInfo {
    id: number;
    email: string;
    country: string | null;
}

export interface AccountCredentials {
  id: number;
  email: string;
  passwordHash: string;
  accountType: AccountType;
  isActive: boolean;
}