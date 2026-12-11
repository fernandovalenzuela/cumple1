import {
  getCurrentSession,
  SessionType,
} from "@/lib/auth/session";

import LogoutTest from "./LogoutTest";

export default async function TestPage() {
  const session = await getCurrentSession();

  return (
    <main className="admin-container">
      <div className="admin-page">
        <section className="admin-card">
          <h1 className="admin-title">
            Birthday App - Test
          </h1>

          <p className="admin-helper mt-2 mb-6">
            Página de pruebas y diagnóstico.
          </p>

          <div className="space-y-2 mb-6">
            <p>
              <strong>Estado de sesión:</strong>{" "}
              {session ? "Activa" : "Sin sesión"}
            </p>

            {session && (
              <>
                <p>
                  <strong>Tipo:</strong>{" "}
                  {SessionType[session.type]}
                </p>

                <p>
                  <strong>Account ID:</strong>{" "}
                  {session.accountId ?? "—"}
                </p>

                <p>
                  <strong>Account Type:</strong>{" "}
                  {session.accountType ?? "—"}
                </p>

                <p>
                  <strong>Event ID:</strong>{" "}
                  {session.eventId ?? "—"}
                </p>
              </>
            )}
          </div>

          <LogoutTest />
        </section>
      </div>
    </main>
  );
}