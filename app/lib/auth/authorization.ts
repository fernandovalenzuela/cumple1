import { redirect, notFound } from "next/navigation";

import {
  getCurrentSession,
  SessionType,
  type SessionData,
} from "./session";

import { AccountType } from "@/lib/constants";

/**
 * Comprueba que un valor corresponda a un AccountType válido.
 */
function isValidAccountType(value: unknown): value is AccountType {
  return (
    value === AccountType.Organizer ||
    value === AccountType.Partner ||
    value === AccountType.Webmaster
  );
}

/**
 * Valida la estructura y los datos de una sesión.
 */
export function isValidSessionData(
  session: unknown
): session is SessionData {
  if (!session || typeof session !== "object") {
    return false;
  }

  const data = session as SessionData;

  if (
    data.eventId !== undefined &&
    (!Number.isInteger(data.eventId) || data.eventId <= 0)
  ) {
    return false;
  }

  if (data.type === SessionType.AccountLogin) {
    return (
      Number.isInteger(data.accountId) &&
      data.accountId! > 0 &&
      isValidAccountType(data.accountType)
    );
  }

  if (data.type === SessionType.EventLogin) {
    return (
      Number.isInteger(data.eventId) &&
      data.eventId! > 0 &&
      data.accountId === undefined &&
      data.accountType === undefined
    );
  }

  return false;
}

/**
 * Obtiene la sesión actual solamente si es válida.
 */
export async function getAuthorizedSession(): Promise<SessionData | null> {
  const session = await getCurrentSession();
  console.log("AUTHORIZED SESSION:", session);
  console.log("SESSION VALID:", isValidSessionData(session));

  if (!isValidSessionData(session)) {
    return null;
  }

  return session;
}

/**
 * Obtiene una sesión administrativa.
 */
export async function getAccountSession(): Promise<SessionData | null> {
  const session = await getAuthorizedSession();

  if (!session || session.type !== SessionType.AccountLogin) {
    return null;
  }

  return session;
}

/**
 * Comprueba si una sesión puede acceder a un área administrativa.
 *
 * Webmaster tiene acceso a todas las áreas.
 */
export function canAccessAccountArea(
  session: SessionData,
  requiredType: AccountType
): boolean {
  if (!isValidSessionData(session)) {
    return false;
  }

  if (!isValidAccountType(requiredType)) {
    return false;
  }

  if (session.type !== SessionType.AccountLogin) {
    return false;
  }

  if (session.accountType === AccountType.Webmaster) {
    return true;
  }

  return session.accountType === requiredType;
}

/**
 * Comprueba si una sesión puede acceder a un evento.
 *
 * Webmaster: acceso global.
 * Organizer / Partner: solamente eventos propios.
 * EventEditor: exclusivamente el evento de su sesión.
 */
export function canAccessEvent(
  session: SessionData,
  eventId: number,
  ownerAccountId: number
): boolean {
  if (!isValidSessionData(session)) {
    return false;
  }

  if (
    !Number.isInteger(eventId) ||
    eventId <= 0 ||
    !Number.isInteger(ownerAccountId) ||
    ownerAccountId <= 0
  ) {
    return false;
  }

  if (session.type === SessionType.EventLogin) {
    return session.eventId === eventId;
  }

  if (session.accountType === AccountType.Webmaster) {
    return true;
  }

  return session.accountId === ownerAccountId;
}

// ==================================================
// FUNCIONES DE PROTECCIÓN
// ==================================================

/**
 * Exige una sesión administrativa.
 *
 * Sin sesión: redirige a /login.
 * EventEditor: deniega el acceso.
 */
export async function requireAccountSession(): Promise<SessionData> {
  const session = await getAuthorizedSession();

  if (!session) {
    redirect("/login");
  }

  if (session.type !== SessionType.AccountLogin) {
    notFound();
  }

  return session;
}

/**
 * Exige un tipo de cuenta determinado.
 *
 * Webmaster puede acceder a todas las áreas administrativas.
 *
 * Sin sesión: redirige a /login.
 * Sin permisos: devuelve 404.
 */
export async function requireAccountType(
  requiredType: AccountType
): Promise<SessionData> {
  const session = await requireAccountSession();

  if (!canAccessAccountArea(session, requiredType)) {
    notFound();
  }

  return session;
}

/**
 * Exige acceso al área de edición de eventos.
 *
 * EventEditor: puede acceder.
 * Webmaster: también puede acceder, conservando su identidad.
 * Organizer / Partner: no pueden acceder.
 */
export async function requireEventEditorAccess(): Promise<SessionData> {
  const session = await getAuthorizedSession();

  if (!session) {
    redirect("/login");
  }

  if (session.type === SessionType.EventLogin) {
    return session;
  }

  if (
    session.type === SessionType.AccountLogin &&
    session.accountType === AccountType.Webmaster
  ) {
    return session;
  }

  notFound();
}

/**
 * Exige una sesión Webmaster.
 *
 * Sin sesión: redirige a /login.
 * Otro tipo de cuenta: devuelve 404.
 */
export async function requireWebmaster(): Promise<SessionData> {
  const session = await requireAccountSession();

  if (session.accountType !== AccountType.Webmaster) {
    notFound();
  }

  return session;
}