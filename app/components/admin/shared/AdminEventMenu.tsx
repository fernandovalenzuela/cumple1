"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { State, Status } from "@/lib/constants";
import { deleteOrganizerEvent } from "@/organizer/admin/events.actions";

interface AdminEventMenuProps {
    eventId: number;
    isPaid: boolean;
    status: Status | null;
}

export default function AdminEventMenu({
    eventId,
    isPaid,
    status,
}: AdminEventMenuProps) {

    const [isOpen, setIsOpen] = useState(false);
    const [showConfirmation, setShowConfirmation] = useState(false);
    const [message, setMessage] = useState("");
    const [isPending, startTransition] = useTransition();

    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {

        function handleClickOutside(event: MouseEvent) {
            if (
                menuRef.current &&
                !menuRef.current.contains(event.target as Node)
            ) {
                setIsOpen(false);
            }
        }

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                setIsOpen(false);
                setShowConfirmation(false);
            }
        }

        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleKeyDown);
        };

    }, []);

    // Ambos accesos a Editar utilizan esta misma función.
    function handleEdit() {
        window.location.href = `/organizer/admin/events/${eventId}/edit`;
    }

    function handleOpenPublishedEvent() {
        setIsOpen(false);
        window.alert("NO IMPLEMENTADO");
    }

    function handleDelete() {

        setMessage("");

        startTransition(async () => {

            const result = await deleteOrganizerEvent(eventId);

            if (result.state === State.ok) {
                setShowConfirmation(false);
                setMessage("");
            } else {
                setMessage(result.message);
            }

        });

    }

    function openDeleteConfirmation() {
        setIsOpen(false);
        setMessage("");
        setShowConfirmation(true);
    }

    return (
        <>
            <div
                className="relative flex flex-col items-center"
                ref={menuRef}
            >

                {/* Menú de tres puntos */}
                <button
                    type="button"
                    onClick={() => setIsOpen(current => !current)}
                    aria-label="Acciones del evento"
                    aria-expanded={isOpen}
                    aria-haspopup="menu"
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--admin-text-soft)] transition-colors hover:bg-gray-100"
                >
                    <svg
                        viewBox="0 0 24 24"
                        className="h-5 w-5"
                        fill="currentColor"
                        aria-hidden="true"
                    >
                        <circle cx="12" cy="5" r="1.8" />
                        <circle cx="12" cy="12" r="1.8" />
                        <circle cx="12" cy="19" r="1.8" />
                    </svg>
                </button>

                {/* Botón Editar siempre visible */}
                <button
                    type="button"
                    onClick={handleEdit}
                    className="admin-button admin-button-xsmall mt-1"
                >
                    Editar
                </button>

                {/* Opciones desplegables */}
                {isOpen && (
                    <div
                        role="menu"
                        className="absolute right-0 top-10 z-30 w-44 rounded-xl border border-[var(--admin-border)] bg-[var(--admin-surface)] p-1 shadow-lg"
                    >

                        <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                                setIsOpen(false);
                                handleEdit();
                            }}
                            className="w-full rounded-lg px-3 py-2.5 text-left text-sm text-[var(--admin-text)] transition-colors hover:bg-gray-100"
                        >
                            Editar
                        </button>

                        <button
                            type="button"
                            role="menuitem"
                            disabled={status !== Status.Published}
                            onClick={handleOpenPublishedEvent}
                            className={`w-full rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                                status === Status.Published
                                    ? "text-[var(--admin-text)] hover:bg-gray-100"
                                    : "cursor-not-allowed text-gray-400"
                            }`}
                        >
                            Ver evento publicado
                        </button>

                        <button
                            type="button"
                            role="menuitem"
                            disabled={isPaid}
                            onClick={openDeleteConfirmation}
                            className={`w-full rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                                isPaid
                                    ? "cursor-not-allowed text-gray-400"
                                    : "text-[var(--admin-error)] hover:bg-red-50"
                            }`}
                        >
                            Eliminar
                        </button>

                    </div>
                )}

            </div>

            {/* Confirmación de eliminación */}
            {showConfirmation && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4">

                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="delete-event-title"
                        className="w-full max-w-sm rounded-2xl bg-[var(--admin-surface)] p-6 shadow-xl"
                    >

                        <h2
                            id="delete-event-title"
                            className="text-lg font-semibold text-[var(--admin-text)]"
                        >
                            Eliminar evento
                        </h2>

                        <p className="mt-3 text-sm text-[var(--admin-text-soft)]">
                            ¿Estás seguro de que querés eliminar este evento?
                            Esta acción lo quitará de tu listado.
                        </p>

                        {message && (
                            <p className="admin-error mt-3 text-sm">
                                {message}
                            </p>
                        )}

                        <div className="mt-6 flex justify-end gap-3">

                            <button
                                type="button"
                                disabled={isPending}
                                onClick={() => {
                                    setShowConfirmation(false);
                                    setMessage("");
                                }}
                                className="admin-button-secondary admin-button-medium"
                            >
                                Cancelar
                            </button>

                            <button
                                type="button"
                                disabled={isPending}
                                onClick={handleDelete}
                                className="admin-button admin-button-medium"
                            >
                                {isPending ? "Eliminando..." : "Eliminar"}
                            </button>

                        </div>

                    </div>

                </div>
            )}

        </>
    );
}