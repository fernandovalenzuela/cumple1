import { AccountRepository } from "@/account/AccountRepository";
import { PlanRepository } from "./PlanRepository";
import type { PlanInfo } from "./dto/planDTOs";

export type PlanSource = "account" | "general";

export interface CommercialContext {
    plan: PlanInfo;
    source: PlanSource;
    promoCodeAllowed: boolean;
}

export type PromoCodeResult =
    | { success: true; plan: PlanInfo; }
    | { success: false;message: string;};

export class PlanService {

    private accountRepository: AccountRepository;
    private planRepository: PlanRepository;

    constructor() {
        this.accountRepository = new AccountRepository();
        this.planRepository = new PlanRepository();
    }

    /**
     * Obtiene el contexto comercial inicial de una cuenta Organizer.
     *
     * Prioridad:
     * 1. Plan específico de la cuenta.
     * 2. Plan general correspondiente al país de la cuenta.
     */
    async getInitialCommercialContext(
        accountId: number
    ): Promise<CommercialContext> {

        if (!Number.isSafeInteger(accountId) || accountId <= 0) {
            throw new Error("Identificador de cuenta inválido.");
        }

        // Obtener información de la cuenta.
        const account = await this.accountRepository.findById(accountId);

        if (!account) {
            throw new Error("No se encontró la cuenta.");
        }

        // El país debe provenir de la cuenta.
        const country = account.country?.trim();

        if (!country) {
            throw new Error(
                "La cuenta no tiene un país configurado. Contactá con soporte."
            );
        }

        // 1. Buscar primero un plan específico de la cuenta.
        const accountPlan =
            await this.planRepository.findAvailableAccountPlan(accountId);

        if (accountPlan) {
            return {
                plan: accountPlan,
                source: "account",
                promoCodeAllowed: false,
            };
        }

        // 2. Si no existe, buscar un plan general del país.
        const generalPlan =
            await this.planRepository.findAvailableGeneralPlan(country);

        if (generalPlan) {
            return {
                plan: generalPlan,
                source: "general",
                promoCodeAllowed: true,
            };
        }

        throw new Error(
            "No hay planes comerciales disponibles para tu cuenta en este momento."
        );
    }

    /**
     * Busca y valida un código promocional.
     *
     * Solamente puede aplicarse cuando el contexto comercial
     * inicial corresponde a un plan general.
     *
     * No modifica ni incrementa currentUses.
     */
    async applyPromoCode(
        context: CommercialContext,
        code: string
    ): Promise<PromoCodeResult> {

        if (!context.promoCodeAllowed || context.source !== "general") {
            return {
                success: false,
                message: "No es posible aplicar un código promocional a este plan.",
            };
        }

        const normalizedCode = code.trim();

        if (!normalizedCode) {
            return {
                success: false,
                message: "Ingresá un código promocional.",
            };
        }

        const promoPlan = await this.planRepository.findAvailablePromoPlan(
            context.plan.country,
            normalizedCode
        );

        if (!promoPlan) {
            return {
                success: false,
                message: "El código promocional no es válido o ya no está disponible.",
            };
        }

        return {
            success: true,
            plan: promoPlan,
        };
    }
}