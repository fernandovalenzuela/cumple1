"use client";

export default function AdminCreateEventButton() {

    function handleClick() {
        window.location.href = "/organizer/admin/events/new";
    }

    return (
        <button
            type="button"
            onClick={handleClick}
            aria-label="Crear nuevo evento"
            className="admin-button fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full p-0 text-3xl shadow-lg sm:bottom-8 sm:right-8"
        >
            +
        </button>
    );
}