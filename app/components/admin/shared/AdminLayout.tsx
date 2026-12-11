import type { AdminLayoutProps } from "./types";
import AdminLayoutClient from "./AdminLayoutClient";

export default function AdminLayout({
    title,
    accountEmail,
    children,
    createContent,
}: AdminLayoutProps) {

    return (
        <AdminLayoutClient
            title={title}
            accountEmail={accountEmail}
            createContent={createContent}
        >
            {children}
        </AdminLayoutClient>
    );
}