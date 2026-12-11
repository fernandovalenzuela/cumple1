import { redirect } from "next/navigation";
import { sql } from "@/lib/db";
import { getCurrentSession, SessionType } from "@/lib/auth/session";
import { AccountType, Status } from "@/lib/constants";
import OnboardingPayment from "@/components/onboarding/OnboardingPayment";
import { PaymentSummaryEvent } from "@/lib/payment/types";
import { contactEmail } from "@/lib/constants";

interface PageProps {
  searchParams: Promise<{ source?: string }>;
}

export default async function Page({ searchParams }: PageProps) {

  const { source } = await searchParams;
  const isAdminSource = source === "admin";

  const session = await getCurrentSession();

  if (
    !session ||
    session.type !== SessionType.AccountLogin ||
    !session.eventId
  ) {
    redirect("/onboarding");
  }

  const eventId = session.eventId;

  // Si viene desde la administración, debe ser un organizador.
  if (
    isAdminSource &&
    (
      session.accountType !== AccountType.Organizer ||
      !session.accountId
    )
  ) {
    redirect("/organizer/admin");
  }

  const rows = await sql<PaymentSummaryEvent[]>`
    select
      e.id,
      e.name,
      e.status,
      e."eventBirthday",
      e."planId",
      p."planName",
      p.description,
      p.price,
      p.discount,
      p.currency,
      p."paymentProvider",
      p."locale"
    from "birthdayEvents" e
    join "birthdayPlans" p
      on p.id = e."planId"
    where e.id = ${session.eventId}
      and (
        ${!isAdminSource}
        or e."accountId" = ${session.accountId ?? -1}
      )
    limit 1
  `;

  const row = rows[0];

  if (!row) {
    redirect(isAdminSource ? "/organizer/admin" : "/onboarding");
  }

  if (
    row.status !== Status.Editing &&
    row.status !== Status.WaitingPayment
  ) {
    redirect(isAdminSource ? "/organizer/admin" : "/onboarding/editor");
  }

  async function handleBack() {
    "use server";

    if (isAdminSource) {
      
      redirect(`/organizer/admin/events/${eventId}/edit`);
    }

    redirect("/onboarding/editor");
  }

  const event = {
    ...row,
    contactEmail,
  };

  return (
    <OnboardingPayment
      event={event}
      currentStep={4}
      totalSteps={5}
      onBack={handleBack}
      adminSource={isAdminSource}
    />
  );
}