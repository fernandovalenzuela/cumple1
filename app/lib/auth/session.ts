"use server";

import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "node:crypto";
import { AccountType } from "@/lib/constants";
import { isLocalNetwork } from "@/lib/utils";

export enum SessionType {
  // Permite distinguir si corresponde a:
  // 1) session de un organizer from marketing, partner o webmaster
  // 2) session de un organizer from partner que edita un evento

  // Sesión de una cuenta administrativa: Organizer, Partner o Webmaster.
  AccountLogin = 0,
  // Sesión de un organizer from partner (no tiene cuenta propia) que edita un único evento.
  EventLogin = 1,

}

export interface SessionData {
  type: SessionType;
  // Identidad de la cuenta administrativa.
  // Presente para Organizer, Partner y Webmaster.
  accountId?: number;
  // Tipo de cuenta administrativa.
  // Organizer, Partner o Webmaster.
  accountType?: AccountType;
  // Evento sobre el que se está trabajando.
  // En un EventEditor es obligatorio.
  // En una cuenta administrativa es opcional.
  eventId?: number;
}

const COOKIE_NAME = "birthday_session";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 días

function getSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    throw new Error("SESSION_SECRET no configurado.");
  }
  return secret;
}

function sign(payload: string): string {
  return createHmac("sha256", getSecret())
    .update(payload)
    .digest("hex");
}

function serialize(session: SessionData): string {
  const payload = Buffer.from(
    JSON.stringify(session)
  ).toString("base64url");
  const signature = sign(payload);
  return `${payload}.${signature}`;
}

function deserialize(value: string): SessionData | null {
  const parts = value.split(".");
  if (parts.length !== 2) {
    return null;
  }

  const payload = parts[0];
  const signature = parts[1];
  const expected = sign(payload);
  const signatureBuffer = Buffer.from(signature, "hex");
  const expectedBuffer = Buffer.from(expected, "hex");

  if (signatureBuffer.length !== expectedBuffer.length) {
    return null;
  }

  if (!timingSafeEqual(signatureBuffer, expectedBuffer)) {
    return null;
  }

  try {
    return JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as SessionData;
  } catch {
    return null;
  }
}

export async function createSession(
  session: SessionData
): Promise<void> {
  const cookieStore = await cookies();

  const normalizedSession: SessionData = {
    ...session,
    accountId: session.accountId !== undefined
      ? Number(session.accountId)
      : undefined,
    eventId: session.eventId !== undefined
      ? Number(session.eventId)
      : undefined,
  };

  cookieStore.set(
    COOKIE_NAME,
    serialize(normalizedSession),
    {
      httpOnly: true,
      secure: !isLocalNetwork,
      sameSite: "lax",
      path: "/",
      maxAge: COOKIE_MAX_AGE,
    }
  );
}

export async function getCurrentSession(): Promise<SessionData | null> {
  const cookieStore = await cookies();
  const cookie = cookieStore.get(COOKIE_NAME);
  if (!cookie) {
    return null;
  }
  return deserialize(cookie.value);
}

export async function setSessionEventId(eventId: number): Promise<void> {
  console.log("SET SESSION EVENT ID:", eventId);
  console.log("TYPEOF EVENT ID:", typeof eventId);

  const session = await getCurrentSession();
  console.log("SESSION BEFORE UPDATE:", session);

  if (!session || session.type !== SessionType.AccountLogin) {
    throw new Error("No existe una sesión administrativa válida.");
  }

  await createSession({
    ...session,
    eventId,
  });
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}