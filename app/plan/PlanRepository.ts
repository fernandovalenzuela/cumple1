import { sql } from "@/lib/db";
import type { PlanInfo } from "./dto/planDTOs";

export class PlanRepository {

    /**
     * Busca el plan específico de una cuenta.
     *
     * Debe estar activo, disponible y no vencido.
     */
    async findAvailableAccountPlan(
        accountId: number
    ): Promise<PlanInfo | null> {

        const rows = await sql<PlanInfo[]>`
            SELECT
                id,
                country,
                locale,
                currency,
                price,
                discount,
                active,
                "expiresAt",
                "maxUses",
                "currentUses",
                code,
                description,
                "accountId",
                "publicationMode",
                "autoPublishDelay",
                "paymentProvider",
                "planName",
                "planMaxGuests",
                "planDurationDays"
            FROM "birthdayPlans"
            WHERE
                "accountId" = ${accountId}
                AND active = true
                AND "currentUses" < "maxUses"
                AND (
                    "expiresAt" IS NULL
                    OR NOW() < "expiresAt"
                )
            ORDER BY "updated_at" DESC NULLS LAST
            LIMIT 1
        `;

        return rows[0] ?? null;
    }


    /**
     * Busca el plan general correspondiente a un país.
     *
     * Un plan general no pertenece a ninguna cuenta.
     */
    async findAvailableGeneralPlan(
        country: string
    ): Promise<PlanInfo | null> {

        const rows = await sql<PlanInfo[]>`
            SELECT
                id,
                country,
                locale,
                currency,
                price,
                discount,
                active,
                "expiresAt",
                "maxUses",
                "currentUses",
                code,
                description,
                "accountId",
                "publicationMode",
                "autoPublishDelay",
                "paymentProvider",
                "planName",
                "planMaxGuests",
                "planDurationDays"
            FROM "birthdayPlans"
            WHERE
                "accountId" IS NULL
                AND country = ${country}
                AND active = true
                AND code IS NULL
                AND "currentUses" < "maxUses"
                AND (
                    "expiresAt" IS NULL
                    OR NOW() < "expiresAt"
                )
            ORDER BY "updated_at" DESC NULLS LAST
            LIMIT 1
        `;

        return rows[0] ?? null;
    }

    /**
     * Busca un plan promocional general por código y país.
     *
     * El código se compara sin distinguir mayúsculas/minúsculas
     * y eliminando espacios al principio y al final.
     */
    async findAvailablePromoPlan(
        country: string,
        code: string
    ): Promise<PlanInfo | null> {

        const normalizedCode = code.trim().toLowerCase();

        const rows = await sql<PlanInfo[]>`
            SELECT
                id,
                country,
                locale,
                currency,
                price,
                discount,
                active,
                "expiresAt",
                "maxUses",
                "currentUses",
                code,
                description,
                "accountId",
                "publicationMode",
                "autoPublishDelay",
                "paymentProvider",
                "planName",
                "planMaxGuests",
                "planDurationDays"
            FROM "birthdayPlans"
            WHERE
                "accountId" IS NULL
                AND country = ${country}
                AND lower(btrim(code)) = ${normalizedCode}
                AND active = true
                AND "currentUses" < "maxUses"
                AND (
                    "expiresAt" IS NULL
                    OR NOW() < "expiresAt"
                )
            ORDER BY "updated_at" DESC NULLS LAST
            LIMIT 1
        `;

        return rows[0] ?? null;
    }

}