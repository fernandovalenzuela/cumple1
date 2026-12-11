"use server";

import { requireAccountType } from "@/lib/auth/authorization";
import { AccountType } from "@/lib/constants";
import { PlanService } from "@/plan/PlanService";

export async function getOrganizerCommercialContext() {
    const session = await requireAccountType(AccountType.Organizer);

    if (session.accountId === undefined) {
        throw new Error("Sesión inválida.");
    }

    const planService = new PlanService();

    return await planService.getInitialCommercialContext(
        session.accountId
    );
}

export async function applyOrganizerPromoCode(code: string) {
    const session = await requireAccountType(AccountType.Organizer);

    if (session.accountId === undefined) {
        throw new Error("Sesión inválida.");
    }

    const planService = new PlanService();

    // Obtener nuevamente el contexto comercial desde el servidor.
    const context = await planService.getInitialCommercialContext(
        session.accountId
    );

    // Validar y buscar el código promocional.
    return await planService.applyPromoCode(context, code);
}