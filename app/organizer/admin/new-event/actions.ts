"use server";

import { redirect } from "next/navigation";
import { getCurrentSession, setSessionEventId, SessionType,} from "@/lib/auth/session";
import { EventRepository } from "@/event/EventRepository";
import { getCoordinates } from "@/lib/countries";


export async function createDraftEvent(data: {
    accountId?: number;
    planId: number;
    occasionType: number;
    name: string;
    eventBirthday: Date | null;
    locationName: string;
    locationAddress: string;
    celebratedAge: number | null;
    isMinorEvent: boolean;
}) {

    const session = await getCurrentSession();

    if ( !session || session.type !== SessionType.AccountLogin ||
        !session.accountId
    ) {
        redirect("/onboarding");
    }

    const repository = new EventRepository();
    const coordinates = await getCoordinates(data.locationAddress.trim());
    const eventBirthday = data.eventBirthday;

    const eventId = await repository.createDraftEvent({
        accountId: session.accountId,
        planId: data.planId,
        occasionType: data.occasionType,
        name: data.name,
        eventBirthday,
        latitude: coordinates.latitude,
        longitude: coordinates.longitude,
        locationName: data.locationName,
        locationAddress: data.locationAddress,
        celebratedAge: data.celebratedAge,
        isMinorEvent: data.isMinorEvent,
    });

    await setSessionEventId(eventId);

    return { success: true, eventId }
}