"use client";

import { useEffect, useRef, useState } from "react";
import { logout } from "@/lib/auth/logout.actions";

interface AdminUserMenuProps {
  accountEmail: string;
}

export default function AdminUserMenu({
  accountEmail,
}: AdminUserMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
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
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setIsOpen((current) => !current)}
        aria-label="Opciones de cuenta"
        aria-expanded={isOpen}
        aria-haspopup="menu"
        className="flex h-10 w-10 items-center justify-center rounded-xl text-[var(--admin-text-soft)] transition-colors hover:bg-gray-100 hover:text-[var(--admin-text)] focus-visible:outline-2 focus-visible:outline-[var(--admin-primary)]"
      >
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className="h-5 w-5"
          aria-hidden="true"
        >
          <circle cx="12" cy="5" r="1.7" />
          <circle cx="12" cy="12" r="1.7" />
          <circle cx="12" cy="19" r="1.7" />
        </svg>
      </button>

      {isOpen && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-64 rounded-xl border border-[var(--admin-border)] bg-[var(--admin-surface)] p-2 shadow-lg"
        >
          <div className="border-b border-[var(--admin-border)] px-3 py-2">
            <p className="truncate text-sm font-medium text-[var(--admin-text)]">
              {accountEmail}
            </p>
          </div>

          <form action={logout}>
            <button
              type="submit"
              role="menuitem"
              className="mt-1 w-full rounded-lg px-3 py-2.5 text-left text-sm text-[var(--admin-text)] transition-colors hover:bg-gray-50"
            >
              Cerrar sesión
            </button>
          </form>
        </div>
      )}
    </div>
  );
}