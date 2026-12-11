import { PaymentProviderType, PublicationMode } from "@/lib/constants";

export interface PlanInfo {
    id: number;
    country: string;
    locale: string;
    currency: string;
    price: string;
    discount: string;
    active: boolean;
    expiresAt: Date | null;
    maxUses: number;
    currentUses: number;
    code: string | null;
    description: string;
    accountId: number | null;
    publicationMode: PublicationMode;
    autoPublishDelay: number;
    paymentProvider: PaymentProviderType;
    planName: string | null;
    planMaxGuests: number | null;
    planDurationDays: number | null;
}