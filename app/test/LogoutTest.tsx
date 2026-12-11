"use client";

import { useState } from "react";
import { logout } from "@/lib/auth/logout.actions";

export default function LogoutTest() {
const [loading, setLoading] = useState(false);

return (
<button
type="button"
className="admin-button"
disabled={loading}
onClick={async () => {
setLoading(true);
await logout();
}}
>
{loading ? "Cerrando sesión..." : "Probar Logout"} </button>
);
}
