"use server";

import { revalidatePath } from "next/cache";
import { AccountType, State } from "@/lib/constants";
import { requireAccountType } from "@/lib/auth/authorization";
import { EventRepository } from "@/event/EventRepository";
import type { SaveEventData } from "@/lib/types";

export interface DeleteEventResult {
    state: State;
    message: string;
}

export async function deleteOrganizerEvent(
    eventId: number
): Promise<DeleteEventResult> {
console.log("##3 deleteOrganizerEvent eventId", eventId);
    if (!Number.isSafeInteger(eventId) || eventId <= 0) {
        return {
            state: State.nok,
            message: "Identificador de evento x2inválido." + eventId,
        };
    }

    try {

        const session = await requireAccountType(AccountType.Organizer);

        if (session.accountId === undefined) {
            return {
                state: State.nok,
                message: "Sesión inválida.",
            };
        }

        const eventRepository = new EventRepository();

        const deleted = await eventRepository.deleteUnpaidEvent(
            eventId,
            session.accountId
        );

        if (!deleted) {
            return {
                state: State.nok,
                message: "No se pudo eliminar el evento. Puede estar pagado o no pertenecer a tu cuenta.",
            };
        }

        revalidatePath("/organizer/admin");

        return {
            state: State.ok,
            message: "Evento eliminado correctamente.",
        };

    } catch (error) {

        console.error("Error eliminando evento:", error);

        return {
            state: State.nok,
            message: "Ocurrió un error al eliminar el evento.",
        };

    }
}

export async function saveOrganizerEvent(
    eventId: number, data: SaveEventData): Promise<void> {
console.log("##4 saveOrganizerEvent eventId", eventId);
    if (!Number.isSafeInteger(eventId) || eventId <= 0) {
        throw new Error("Identificador de evento xinválido.");
    }

    const session = await requireAccountType(AccountType.Organizer);

    if (session.accountId === undefined) {
        throw new Error("Sesión inválida.");
    }

    const eventRepository = new EventRepository();

    await eventRepository.saveEditorEvent(
        eventId, session.accountId, data
    );

    revalidatePath("/organizer/admin");
}