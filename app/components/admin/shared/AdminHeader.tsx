import AdminUserMenu from "./AdminUserMenu";

interface AdminHeaderProps {
  title: string;
  accountEmail: string;
}

export default function AdminHeader({
  title,
  accountEmail,
}: AdminHeaderProps) {
  return (
    <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-[var(--admin-border)] bg-[var(--admin-surface)] px-4 sm:px-6 lg:px-8">

      <h1 className="truncate text-lg font-semibold text-[var(--admin-text)] sm:text-xl">
        {title}
      </h1>

      <div className="flex shrink-0 items-center gap-2">
        {/*<button
          type="button"
          disabled
          title="Próximamente"
          className="admin-button min-h-10 px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
        >
          Nuevo
        </button>*/}

        <AdminUserMenu accountEmail={accountEmail} />
      </div>

    </header>
  );
}