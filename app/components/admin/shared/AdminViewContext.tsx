"use client";

import { createContext, useContext } from "react";

type AdminViewContextType = {
    showEvents: () => void;
};

const AdminViewContext = createContext<AdminViewContextType | null>(null);

export function AdminViewProvider({ children, showEvents,}: {
    children: React.ReactNode; showEvents: () => void;
}) {
    return (
        <AdminViewContext.Provider value={{ showEvents }}>
            {children}
        </AdminViewContext.Provider>
    );
}

export function useAdminView() {
    return useContext(AdminViewContext);
}