  import { AccountType, Status } from "@/lib/constants";
  import { requireAccountType } from "@/lib/auth/authorization";
  import AdminLayout from "@/components/admin/shared/AdminLayout";
  import { EventRepository } from "@/event/EventRepository";
  import { AccountRepository } from "@/account/AccountRepository";
  import AdminEventMenu from "@/components/admin/shared/AdminEventMenu";
  import NewEventContent from "./new-event/NewEventContent";
  import { statusColors, statusLabels } from "@/lib/constants";


  function formatEventDate(date: Date | null): string {
    if (!date) {
      return "Fecha no definida";
    }

    return new Intl.DateTimeFormat("es-AR", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "America/Argentina/Buenos_Aires",
    }).format(new Date(date));
  }

  export default async function OrganizerAdminPage() {

    const session = await requireAccountType(AccountType.Organizer);

    if (session.accountId === undefined) {
      throw new Error("La sesión no contiene un accountId válido.");
    }

    const accountRepository = new AccountRepository();
    const account = await accountRepository.findById(session.accountId);

    if (!account) {
      throw new Error("No se encontró la cuenta.");
    }

    const eventRepository = new EventRepository();
    const events = await eventRepository.findByAccountId(session.accountId);

    return (
      <AdminLayout
        title="Mis eventos"
        accountEmail={account.email}
        createContent={<NewEventContent />}
      >
        <section className="mx-auto w-full max-w-none px-4 py-6 sm:px-6 lg:px-8">

          {events.length === 0 ? (

            <div className="admin-card py-12 text-center">

              <h2 className="text-lg font-semibold text-[var(--admin-text)]">
                Todavía no tenés eventos
              </h2>

              <p className="admin-helper mt-2">
                Cuando crees un evento, aparecerá en esta sección.
              </p>

            </div>

          ) : (

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">

              {events.map((event) => (

                <article
                  key={event.id}
                  className="flex min-h-36 min-w-0 items-center gap-3 rounded-2xl border border-[var(--admin-border)] bg-[var(--admin-surface)] p-4 shadow-sm transition-shadow hover:shadow-md"
                >

                  {/* Imagen */}
                  <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-gray-100 sm:h-28 sm:w-28">

                    <img
                      src={event.picture || "/client/people/unknown_person.jpg"}
                      alt={event.name || "Imagen del evento"}
                      className="h-full w-full object-cover"
                    />

                  </div>

                  {/* Información */}
                  <div className="min-w-0 flex-1">

                    <h3 className="truncate text-sm font-semibold text-[var(--admin-text)] sm:text-base">
                      {event.name || "Evento sin nombre"}
                    </h3>

                    {/* Fecha */}
                    <p className="mt-2 text-xs text-[var(--admin-text-soft)] sm:text-sm">
                      🕐 {formatEventDate(event.eventBirthday)}
                    </p>

                    {/* Estado */}
                    <div className="mt-3">

                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                          event.status !== null
                            ? statusColors[event.status] ?? "bg-gray-100 text-gray-700"
                            : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {event.status !== null
                          ? statusLabels[event.status] ?? "Estado desconocido"
                          : "Estado desconocido"}
                      </span>

                    </div>

                  </div>

                  {/* Acciones */}
                  <div className="flex shrink-0 flex-col items-center">
                    <AdminEventMenu
                        eventId={event.id}
                        isPaid={event.isPaid}
                        status={event.status}
                    />
                  </div>

                </article>

              ))}

            </div>

          )}

        </section>
      </AdminLayout>
    );
  }