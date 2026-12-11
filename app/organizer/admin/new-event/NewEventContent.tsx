"use client";

import { useState } from "react";
import CommercialContext from "./CommercialContext";
import EventPage from "@/onboarding/event/EventPage";

type PlanInfo = {
    id: number;
    country: string;
    locale: string;
    currency: string;
    price: string;
    discount: string;
    code: string | null;
    description: string;
    planName: string | null;
    planMaxGuests: number | null;
    planDurationDays: number | null;
};

type CommercialContextType = {
    plan: PlanInfo;
    source: "account" | "general";
    promoCodeAllowed: boolean;
};

export default function NewEventContent() {

    const [commercialContext, setCommercialContext] =
        useState<CommercialContextType | null>(null);

    return (
        <div className="space-y-6">

            <CommercialContext
                onContextChange={setCommercialContext}
            />

            {commercialContext && (
                <EventPage
                    occasionType={0}
                    mode="admin"
                    planId={commercialContext.plan.id}
                    commercialPlan={commercialContext.plan}
                    commercialSource={commercialContext.source}
                />
            )}

        </div>
    );
}