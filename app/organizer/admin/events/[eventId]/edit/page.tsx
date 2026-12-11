import { redirect } from "next/navigation";
import { AccountType, AccessType } from "@/lib/constants";
import { requireAccountType } from "@/lib/auth/authorization";
import { EventRepository } from "@/event/EventRepository";
import OnboardingEditor from "@/components/onboarding/OnboardingEditor";
import type { Event } from "@/lib/types";
import { getImageUrl } from "@/lib/images/imageUrl";
import { saveOrganizerEvent } from "@/organizer/admin/events.actions";
import { setSessionEventId } from "@/lib/auth/session";


interface PageProps {
  params: Promise<{
    eventId: string;
  }>;
}


export default async function Page({ params }: PageProps) {

  const { eventId: rawEventId } = await params;
  const eventId = Number(rawEventId);

  if (!Number.isSafeInteger(eventId) || eventId <= 0) {
    redirect("/organizer/admin");
  }

  const session = await requireAccountType(AccountType.Organizer);

  if (session.accountId === undefined) {
    redirect("/organizer/admin");
  }

  const eventRepository = new EventRepository();

  const result = await eventRepository.findForAdminEditor(
    eventId,
    session.accountId
  );

  if (!result) {
    redirect("/organizer/admin");
  }

  const { row, gallery: galleryData } = result;


  // GALERÍA

  const gallery = galleryData.map((g, index) => ({
    id: g.id,
    picture: getImageUrl(g.picture, g.updated_at),
    slot: index + 1,
    thumbnail: g.thumbnail
      ? getImageUrl(g.thumbnail, g.updated_at)
      : undefined,
    description: g.description,
    status: "unchanged" as const,
  }));


  // EVENTO

  const event: Event = {

    eventId: row.id,
    accountId: row.accountId,

    accessType: row.accessType,
    occasionType: row.occasionType,
    status: row.status,

    name: row.name,

    title_1: row.title_1,
    title_2: row.title_2,
    subtitle_1: row.subtitle_1,
    subtitle_2: row.subtitle_2,

    eventBirthday: row.eventBirthday,
    celebratedAge: row.celebratedAge,
    isMinorEvent: row.isMinorEvent,

    locationName: row.locationName,
    locationAddress: row.locationAddress,

    picture: getImageUrl(row.picture, row.updated_at),
    locationPicture: getImageUrl(row.locationPicture, row.updated_at),

    latitude: row.latitude,
    longitude: row.longitude,

    allowMessages: row.allowMessages,
    showMessagesList: row.showMessagesList,

    theme: row.theme,
    animationType: row.animationType,
    fontType: row.fontType || "Poppins",

    customerComment: row.customerComment,
    internalComment: row.internalComment,

    backgroundMotive: row.backgroundMotive,

    personMaxGuestOpenEvent: row.personMaxGuestOpenEvent,
    askFoodType: row.askFoodType,

    gallery,
    galleryTitle: row.galleryTitle,

    rsvpDeadline: row.rsvpDeadline,
    maxGuests: row.maxGuests,

    planId: row.planId,
    planMaxGuests: row.planMaxGuests,

    eventExpiresAt: row.eventExpiresAt,

    publicSlug: row.publicSlug,
    updatedAt: row.updated_at,
  };


  // ACCIÓN AL FINALIZAR

  async function handleNext() {
    "use server";

    await setSessionEventId(eventId);
console.log("##3 eventId (/onboarding/payment?source=admin)", eventId);
    redirect("/onboarding/payment?source=admin");
  }


  // GUARDADO ESPECÍFICO DEL EVENTO

  const saveAction = saveOrganizerEvent.bind(null, eventId);


  return (
    <OnboardingEditor
      event={event}
      guest={null}
      accessType={event.accessType ?? AccessType.Open}
      currentStep={1}
      totalSteps={1}
      nextLabel="Guardar cambios"
      loading={false}
      nextDisabled={false}
      onNext={handleNext}
      mode="admin"
      requireConditionsConfirmation={true}
      saveAction={saveAction}
    />
  );

}