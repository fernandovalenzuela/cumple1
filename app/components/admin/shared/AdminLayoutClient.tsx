    "use client";

    import { useState, type ReactNode } from "react";
    import AdminUserMenu from "./AdminUserMenu";
    import { AdminViewProvider } from "./AdminViewContext";

    interface AdminLayoutClientProps {
        title: string;
        accountEmail: string;
        children: ReactNode;
        createContent?: ReactNode;
    }

    type AdminView = "events" | "new";

    export default function AdminLayoutClient({
        title,
        accountEmail,
        children,
        createContent,
    }: AdminLayoutClientProps) {

        const [activeView, setActiveView] = useState<AdminView>("events");

        function showEvents() {
            setActiveView("events");
        }

        function showNewEvent() {
            setActiveView("new");
        }

        const isEventsView = activeView === "events";

        return (
            <div className="admin-container min-h-screen">

                {/* Encabezado */}
                <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-[var(--admin-border)] bg-[var(--admin-surface)] px-4 sm:px-6 lg:px-8">

                    <h1 className="truncate text-lg font-semibold text-[var(--admin-text)] sm:text-xl">
                        {title}
                    </h1>

                    <div className="flex shrink-0 items-center gap-3">

                        {/* Botón Nuevo: solamente desktop */}
                        <button
                            type="button"
                            onClick={showNewEvent}
                            className="admin-button hidden min-h-10 items-center gap-2 px-4 py-2 text-sm lg:inline-flex"
                        >
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                className="h-5 w-5"
                                aria-hidden="true"
                            >
                                <path d="M12 5v14" />
                                <path d="M5 12h14" />
                            </svg>

                            Nuevo
                        </button>

                        <AdminUserMenu accountEmail={accountEmail} />

                    </div>

                </header>

                {/* Contenido principal */}
                <main className="min-w-0 pb-[calc(4rem+env(safe-area-inset-bottom))] lg:pb-0">

                    {isEventsView ? (

                        <div>
                            {children}
                        </div>

                    ) : (

                        <div className="admin-page admin-page--no-top-padding w-full">
                             {createContent ? (
                                <AdminViewProvider showEvents={showEvents}>
                                    {createContent}
                                </AdminViewProvider>
                            ) : (
                                <div className="admin-card py-12 text-center">
                                    {/* Conservá aquí el contenido alternativo que ya tenías */}
                                </div>
                            )}
                        </div>
                    )}

                </main>

                {/* Navegación inferior: solamente mobile/tablet */}
                <nav
                    aria-label="Navegación principal"
                    className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--admin-border)] bg-[var(--admin-surface)] lg:hidden"
                >

                    <div className="grid grid-cols-2">

                        {/* Eventos */}
                        <button
                            type="button"
                            onClick={showEvents}
                            aria-current={isEventsView ? "page" : undefined}
                            className={`flex min-h-16 flex-col items-center justify-center gap-1 transition-colors ${
                                isEventsView
                                    ? "text-[var(--admin-primary)]"
                                    : "text-[var(--admin-text-soft)] hover:bg-gray-50"
                            }`}
                        >

                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="h-5 w-5"
                                aria-hidden="true"
                            >
                                <path d="m3 10 9-7 9 7" />
                                <path d="M5 9v12h14V9" />
                                <path d="M9 21v-7h6v7" />
                            </svg>

                            <span className="text-xs font-medium">
                                Eventos
                            </span>

                        </button>

                        {/* Nuevo */}
                        <button
                            type="button"
                            onClick={showNewEvent}
                            aria-current={!isEventsView ? "page" : undefined}
                            className={`flex min-h-16 flex-col items-center justify-center gap-1 transition-colors ${
                                !isEventsView
                                    ? "text-[var(--admin-primary)]"
                                    : "text-[var(--admin-text-soft)] hover:bg-gray-50"
                            }`}
                        >

                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                className="h-5 w-5"
                                aria-hidden="true"
                            >
                                <path d="M12 5v14" />
                                <path d="M5 12h14" />
                            </svg>

                            <span className="text-xs font-medium">
                                Nuevo
                            </span>

                        </button>

                    </div>

                    {/* Safe area inferior */}
                    <div className="h-[env(safe-area-inset-bottom)]" />

                </nav>

            </div>
        );
    }