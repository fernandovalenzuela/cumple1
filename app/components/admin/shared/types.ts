import type { ReactNode } from "react";

export interface AdminNavItem {
    label: string;
    href: string;
    icon?: ReactNode;
}

export interface AdminLayoutProps {
    title: string;
    accountEmail: string;
    children: ReactNode;
    createContent?: ReactNode;
}