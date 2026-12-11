import { sql } from "@/lib/db";
import { EventInfo } from "./dto/eventDTOs";
import type { SaveEventData } from "@/lib/types";
import { processImage, getEventImagePath, getEventThumbnailPath, deleteImage} from "@/lib/images/imagePipeline";
import { getBackgroundMotiveNameByUrl } from "@/lib/appearance";
import { getRsvpDeadlineFromEventBirthday } from "@/lib/utils";
import { Status } from "@/lib/constants";

export class EventRepository {

    async createDraftEvent(data: {
        accountId: number;
        planId: number;
        occasionType: number;
        name: string;
        eventBirthday: Date | null;
        latitude: number | null;
        longitude: number | null;
        locationName: string;
        locationAddress: string;
        celebratedAge: number | null;
        isMinorEvent: boolean;
    }): Promise<number> {

        const rows = await sql<{ id: number }[]>`
            INSERT INTO "birthdayEvents" (
                "accountId",
                "planId",
                "occasionType",
                status,
                name,
                "eventBirthday",
                latitude,
                longitude,
                "locationName",
                "locationAddress",
                "celebratedAge",
                "isMinorEvent"
            )
            VALUES (
                ${data.accountId},
                ${data.planId},
                ${data.occasionType},
                ${Status.Draft},
                ${data.name},
                ${data.eventBirthday},
                ${data.latitude},
                ${data.longitude},
                ${data.locationName},
                ${data.locationAddress},
                ${data.celebratedAge},
                ${data.isMinorEvent}
            )
            RETURNING id
        `;

        if (rows.length === 0) {
            throw new Error("No se pudo crear el evento.");
        }

        return Number(rows[0].id);
    }

    async findByAccountId(accountId: number): Promise<EventInfo[]> {

        const rows = await sql<EventInfo[]>`
            SELECT
                e.id,
                e.name,
                e.picture,
                e."eventBirthday",
                e.status,
                (
                    e."paymentDate" IS NOT NULL
                    OR EXISTS (
                        SELECT 1
                        FROM "birthdayPayments" p
                        WHERE p."eventId" = e.id
                        AND p."paymentDate" IS NOT NULL
                    )
                ) AS "isPaid"
            FROM "birthdayEvents" e
            WHERE e."accountId" = ${accountId}
              AND e."isActive" = true
            ORDER BY e.created_at DESC
        `;

        return rows;
    }

    async deleteUnpaidEvent(
        eventId: number,
        accountId: number
    ): Promise<boolean> {

        const rows = await sql<{ id: number }[]>`
            UPDATE "birthdayEvents" e
            SET
                "isActive" = false,
                status = ${Status.Cancelled},
                updated_at = NOW()
            WHERE e.id = ${eventId}
              AND e."accountId" = ${accountId}
              AND e."isActive" = true
              AND e."paymentDate" IS NULL
              AND NOT EXISTS (
                    SELECT 1
                    FROM "birthdayPayments" p
                    WHERE p."eventId" = e.id
                      AND p."paymentDate" IS NOT NULL
              )
            RETURNING e.id
        `;

        return rows.length > 0;
    }

    async saveEditorEvent(
        eventId: number,
        accountId: number,
        data: SaveEventData
    ): Promise<void> {

        const event = data.event;

        if (!event) {
            throw new Error("Evento inválido.");
        }

        const theme = event.theme ?? null;
        const fontType = event.fontType ?? null;
        const subtitle_2 = event.subtitle_2 ?? null;
        const locationAddress = event.locationAddress ?? null;
        const customerComment = event.customerComment ?? null;

        const backgroundMotive =
            typeof event.backgroundMotive === "object" &&
            event.backgroundMotive !== null &&
            event.backgroundMotive.url
                ? getBackgroundMotiveNameByUrl(event.backgroundMotive.url)
                : event.backgroundMotive;

        let rsvpDeadline = event.rsvpDeadline;

        if (!event.rsvpDeadline) {
            rsvpDeadline = getRsvpDeadlineFromEventBirthday(
                event.eventBirthday
            );
        }

        await sql.begin(async (sql) => {

            // Actualizar datos principales del evento.
            // La cuenta también se verifica para impedir modificaciones
            // de eventos pertenecientes a otro usuario.

            const updated = await sql`
                UPDATE "birthdayEvents"
                SET
                    status = CASE
                        WHEN status = ${Status.Draft} THEN ${Status.Editing}
                        ELSE status
                    END,
                    name = ${event.name},
                    title_1 = ${event.title_1},
                    title_2 = ${event.title_2},
                    subtitle_1 = ${event.subtitle_1},
                    subtitle_2 = ${subtitle_2},
                    "eventBirthday" = ${event.eventBirthday},
                    "accessType" = ${event.accessType},
                    "locationName" = ${event.locationName},
                    "locationAddress" = ${locationAddress},
                    theme = ${theme},
                    "animationType" = ${event.animationType},
                    "fontType" = ${fontType},
                    "allowMessages" = ${event.allowMessages},
                    "showMessagesList" = ${event.showMessagesList},
                    "backgroundMotive" = ${backgroundMotive},
                    "personMaxGuestOpenEvent" = ${event.personMaxGuestOpenEvent},
                    "maxGuests" = ${event.maxGuests},
                    "askFoodType" = ${event.askFoodType},
                    "galleryTitle" = ${event.galleryTitle},
                    "rsvpDeadline" = ${rsvpDeadline},
                    "customerComment" = ${customerComment}
                WHERE
                    id = ${eventId}
                    AND "accountId" = ${accountId}
                    AND "isActive" = true
                RETURNING id
            `;

            if (updated.length === 0) {
                throw new Error("Evento inexistente o sin autorización.");
            }

            // Procesar imágenes principales.

            for (const [field, file] of Object.entries(data.pendingFiles)) {

                const imagePath = getEventImagePath(eventId, field);

                await processImage(file, imagePath);

                const publicPath = `/events/${eventId}/${field}.webp`;

                if (field === "picture") {
                    await sql`
                        UPDATE "birthdayEvents"
                        SET picture = ${publicPath}
                        WHERE id = ${eventId}
                        AND "accountId" = ${accountId}
                    `;
                } else if (field === "locationPicture") {
                    await sql`
                        UPDATE "birthdayEvents"
                        SET "locationPicture" = ${publicPath}
                        WHERE id = ${eventId}
                        AND "accountId" = ${accountId}
                    `;
                }
            }

            // Procesar galería.

            for (const item of event.gallery ?? []) {

                switch (item.status) {

                    case "new": {

                        const sequence = await sql`
                            SELECT nextval(
                                pg_get_serial_sequence('"birthdayGallery"', 'id')
                            ) AS id
                        `;

                        const galleryId = Number(sequence[0].id);

                        const imageName = `gallery_${galleryId}`;

                        const paths = {
                            imagePath: getEventImagePath(eventId, imageName),
                            thumbnailPath: getEventThumbnailPath(eventId, imageName),
                            publicPath: `/events/${eventId}/${imageName}.webp`,
                            publicThumbnailPath:
                                `/events/${eventId}/thumbs/${imageName}.webp`
                        };

                        const file = data.pendingGalleryFiles[
                            `gallery${item.slot}`
                        ];

                        if (file) {
                            await processImage(
                                file,
                                paths.imagePath,
                                paths.thumbnailPath
                            );
                        }

                        await sql`
                            INSERT INTO "birthdayGallery"
                            (
                                id,
                                "birthdayEventId",
                                picture,
                                thumbnail,
                                description,
                                position
                            )
                            VALUES
                            (
                                ${galleryId},
                                ${eventId},
                                ${paths.publicPath},
                                ${paths.publicThumbnailPath},
                                ${item.description ?? null},
                                ${item.slot}
                            )
                        `;

                        break;
                    }

                    case "updated": {

                        const imageName = `gallery_${item.id}`;

                        const paths = {
                            imagePath: getEventImagePath(eventId, imageName),
                            thumbnailPath: getEventThumbnailPath(eventId, imageName),
                            publicPath: `/events/${eventId}/${imageName}.webp`,
                            publicThumbnailPath:
                                `/events/${eventId}/thumbs/${imageName}.webp`
                        };

                        const file = data.pendingGalleryFiles[
                            `gallery${item.slot}`
                        ];

                        if (file) {
                            await processImage(
                                file,
                                paths.imagePath,
                                paths.thumbnailPath
                            );
                        }

                        await sql`
                            UPDATE "birthdayGallery"
                            SET
                                picture = ${paths.publicPath},
                                thumbnail = ${paths.publicThumbnailPath},
                                description = ${item.description ?? null},
                                position = ${item.slot}
                            WHERE
                                id = ${item.id}
                                AND "birthdayEventId" = ${eventId}
                        `;

                        break;
                    }

                    case "deleted": {

                        const imageName = `gallery_${item.id}`;

                        const imagePath = getEventImagePath(eventId, imageName);
                        const thumbnailPath = getEventThumbnailPath(eventId, imageName);

                        await sql`
                            DELETE FROM "birthdayGallery"
                            WHERE
                                id = ${item.id}
                                AND "birthdayEventId" = ${eventId}
                        `;

                        await deleteImage(imagePath, thumbnailPath);

                        break;
                    }

                    case "unchanged": {

                        await sql`
                            UPDATE "birthdayGallery"
                            SET
                                description = ${item.description ?? null},
                                position = ${item.slot}
                            WHERE
                                id = ${item.id}
                                AND "birthdayEventId" = ${eventId}
                        `;

                        break;
                    }
                }
            }
        });
    }

    async findForAdminEditor(
        eventId: number,
        accountId: number
    ) {

        // Datos principales del evento y del plan asociado.

        const data = await sql`
            SELECT
                b.id,
                b."accountId",
                b."accessType",
                b."occasionType",
                b.status,
                b.name,
                b.title_1,
                b.title_2,
                b.subtitle_1,
                b.subtitle_2,
                b."eventBirthday",
                b."celebratedAge",
                b."isMinorEvent",
                b."locationName",
                b."locationAddress",
                b.picture,
                b."locationPicture",
                b.latitude,
                b.longitude,
                b."allowMessages",
                b."showMessagesList",
                b.theme,
                b."animationType",
                b."fontType",
                b."customerComment",
                b."internalComment",
                b."backgroundMotive",
                b."personMaxGuestOpenEvent",
                b."askFoodType",
                b."galleryTitle",
                b."rsvpDeadline",
                b."maxGuests",
                b."planId",
                COALESCE(p."planMaxGuests", 0) AS "planMaxGuests",
                b."eventExpiresAt",
                b."publicSlug",
                b."updated_at"
            FROM "birthdayEvents" b
            LEFT JOIN "birthdayPlans" p
                ON p.id = b."planId"
            WHERE
                b.id = ${eventId}
                AND b."accountId" = ${accountId}
                AND b."isActive" = true
            LIMIT 1
        `;

        const row = data[0];

        if (!row) {
            return null;
        }

        // Galería del evento.

        const gallery = await sql`
            SELECT
                id,
                picture,
                thumbnail,
                description,
                updated_at
            FROM "birthdayGallery"
            WHERE
                "birthdayEventId" = ${eventId}
                AND "isActive" = true
            ORDER BY position ASC, id ASC
        `;

        return {
            row,
            gallery
        };
    }

}