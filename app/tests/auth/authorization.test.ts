import { describe, it, expect, vi, beforeEach } from "vitest";

import {
  requireAccountSession,
  requireAccountType,
  requireEventEditorAccess,
  requireWebmaster,
} from "@/lib/auth/authorization";

import {
  isValidSessionData,
  getAuthorizedSession,
  getAccountSession,
  canAccessAccountArea,
  canAccessEvent,
} from "@/lib/auth/authorization";

import {
  getCurrentSession,
  SessionType,
  type SessionData,
} from "@/lib/auth/session";

import { AccountType } from "@/lib/constants";

// Mock de la lectura de la sesión.
vi.mock("@/lib/auth/session", () => ({
  getCurrentSession: vi.fn(),

  SessionType: {
    Account: 0,
    EventEditor: 1,
  },
}));

// Mock de navegacion.
vi.mock("next/navigation", () => ({
  redirect: vi.fn((path: string) => {
    throw new Error(`REDIRECT:${path}`);
  }),

  notFound: vi.fn(() => {
    throw new Error("NOT_FOUND");
  }),
}));

const mockedGetCurrentSession = vi.mocked(getCurrentSession);

// --------------------------------------------------
// FACTORIES
// --------------------------------------------------

function createAccountSession(
  accountType: AccountType,
  accountId = 1
): SessionData {
  return {
    type: SessionType.AccountLogin,
    accountId,
    accountType,
  };
}

function createEventEditorSession(
  eventId = 100
): SessionData {
  return {
    type: SessionType.EventLogin,
    eventId,
  };
}

// --------------------------------------------------
// isValidSessionData
// --------------------------------------------------

describe("isValidSessionData", () => {

  it("acepta una sesión Organizer válida", () => {
    expect(
      isValidSessionData(
        createAccountSession(AccountType.Organizer)
      )
    ).toBe(true);
  });

  it("acepta una sesión Partner válida", () => {
    expect(
      isValidSessionData(
        createAccountSession(AccountType.Partner)
      )
    ).toBe(true);
  });

  it("acepta una sesión Webmaster válida", () => {
    expect(
      isValidSessionData(
        createAccountSession(AccountType.Webmaster)
      )
    ).toBe(true);
  });

  it("acepta una sesión EventEditor válida", () => {
    expect(
      isValidSessionData(
        createEventEditorSession()
      )
    ).toBe(true);
  });

  it("rechaza una sesión nula", () => {
    expect(isValidSessionData(null)).toBe(false);
  });

  it("rechaza una sesión indefinida", () => {
    expect(isValidSessionData(undefined)).toBe(false);
  });

  it("rechaza una sesión sin tipo", () => {
    expect(
      isValidSessionData({
        accountId: 1,
        accountType: AccountType.Organizer,
      })
    ).toBe(false);
  });

  it("rechaza un tipo de sesión desconocido", () => {
    expect(
      isValidSessionData({
        type: 99,
        accountId: 1,
        accountType: AccountType.Organizer,
      })
    ).toBe(false);
  });

  it("rechaza una cuenta sin accountId", () => {
    expect(
      isValidSessionData({
        type: SessionType.AccountLogin,
        accountType: AccountType.Organizer,
      })
    ).toBe(false);
  });

  it("rechaza una cuenta sin accountType", () => {
    expect(
      isValidSessionData({
        type: SessionType.AccountLogin,
        accountId: 1,
      })
    ).toBe(false);
  });

  it("rechaza un accountId inválido", () => {
    expect(
      isValidSessionData({
        type: SessionType.AccountLogin,
        accountId: 0,
        accountType: AccountType.Organizer,
      })
    ).toBe(false);
  });

  it("rechaza un accountType desconocido", () => {
    expect(
      isValidSessionData({
        type: SessionType.AccountLogin,
        accountId: 1,
        accountType: 99,
      })
    ).toBe(false);
  });

  it("rechaza un EventEditor sin eventId", () => {
    expect(
      isValidSessionData({
        type: SessionType.EventLogin,
      })
    ).toBe(false);
  });

  it("rechaza un EventEditor con eventId inválido", () => {
    expect(
      isValidSessionData({
        type: SessionType.EventLogin,
        eventId: 0,
      })
    ).toBe(false);
  });

  it("rechaza un EventEditor con accountId", () => {
    expect(
      isValidSessionData({
        type: SessionType.EventLogin,
        eventId: 100,
        accountId: 1,
      })
    ).toBe(false);
  });

  it("rechaza un eventId inválido en una cuenta administrativa", () => {
    expect(
      isValidSessionData({
        type: SessionType.AccountLogin,
        accountId: 1,
        accountType: AccountType.Organizer,
        eventId: -1,
      })
    ).toBe(false);
  });

});

// --------------------------------------------------
// getAuthorizedSession
// --------------------------------------------------

describe("getAuthorizedSession", () => {

  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("devuelve una sesión válida", async () => {
    const session = createAccountSession(
      AccountType.Organizer
    );

    mockedGetCurrentSession.mockResolvedValue(session);

    expect(await getAuthorizedSession()).toEqual(session);
  });

  it("devuelve null cuando no existe sesión", async () => {
    mockedGetCurrentSession.mockResolvedValue(null);

    expect(await getAuthorizedSession()).toBeNull();
  });

  it("devuelve null cuando la sesión es inválida", async () => {
    mockedGetCurrentSession.mockResolvedValue({
      type: SessionType.AccountLogin,
      accountId: 0,
      accountType: AccountType.Organizer,
    } as SessionData);

    expect(await getAuthorizedSession()).toBeNull();
  });

});

// --------------------------------------------------
// getAccountSession
// --------------------------------------------------

describe("getAccountSession", () => {

  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("devuelve una sesión administrativa Organizer", async () => {
    const session = createAccountSession(
      AccountType.Organizer
    );

    mockedGetCurrentSession.mockResolvedValue(session);

    expect(await getAccountSession()).toEqual(session);
  });

  it("devuelve una sesión administrativa Partner", async () => {
    const session = createAccountSession(
      AccountType.Partner
    );

    mockedGetCurrentSession.mockResolvedValue(session);

    expect(await getAccountSession()).toEqual(session);
  });

  it("devuelve una sesión administrativa Webmaster", async () => {
    const session = createAccountSession(
      AccountType.Webmaster
    );

    mockedGetCurrentSession.mockResolvedValue(session);

    expect(await getAccountSession()).toEqual(session);
  });

  it("rechaza una sesión EventEditor", async () => {
    mockedGetCurrentSession.mockResolvedValue(
      createEventEditorSession()
    );

    expect(await getAccountSession()).toBeNull();
  });

  it("rechaza una sesión inexistente", async () => {
    mockedGetCurrentSession.mockResolvedValue(null);

    expect(await getAccountSession()).toBeNull();
  });

});

// --------------------------------------------------
// canAccessAccountArea
// --------------------------------------------------

describe("canAccessAccountArea", () => {

  it("Organizer puede acceder al área Organizer", () => {
    const session = createAccountSession(
      AccountType.Organizer
    );

    expect(
      canAccessAccountArea(session, AccountType.Organizer)
    ).toBe(true);
  });

  it("Organizer no puede acceder al área Partner", () => {
    const session = createAccountSession(
      AccountType.Organizer
    );

    expect(
      canAccessAccountArea(session, AccountType.Partner)
    ).toBe(false);
  });

  it("Organizer no puede acceder al área Webmaster", () => {
    const session = createAccountSession(
      AccountType.Organizer
    );

    expect(
      canAccessAccountArea(session, AccountType.Webmaster)
    ).toBe(false);
  });

  it("Partner puede acceder al área Partner", () => {
    const session = createAccountSession(
      AccountType.Partner
    );

    expect(
      canAccessAccountArea(session, AccountType.Partner)
    ).toBe(true);
  });

  it("Partner no puede acceder al área Organizer", () => {
    const session = createAccountSession(
      AccountType.Partner
    );

    expect(
      canAccessAccountArea(session, AccountType.Organizer)
    ).toBe(false);
  });

  it("Webmaster puede acceder al área Organizer", () => {
    const session = createAccountSession(
      AccountType.Webmaster
    );

    expect(
      canAccessAccountArea(session, AccountType.Organizer)
    ).toBe(true);
  });

  it("Webmaster puede acceder al área Partner", () => {
    const session = createAccountSession(
      AccountType.Webmaster
    );

    expect(
      canAccessAccountArea(session, AccountType.Partner)
    ).toBe(true);
  });

  it("Webmaster puede acceder al área Webmaster", () => {
    const session = createAccountSession(
      AccountType.Webmaster
    );

    expect(
      canAccessAccountArea(session, AccountType.Webmaster)
    ).toBe(true);
  });

  it("EventEditor no puede acceder a áreas administrativas", () => {
    const session = createEventEditorSession();

    expect(
      canAccessAccountArea(session, AccountType.Organizer)
    ).toBe(false);
  });

  it("rechaza una sesión inválida", () => {
    expect(
      canAccessAccountArea(
        {
          type: SessionType.AccountLogin,
          accountId: 0,
          accountType: AccountType.Organizer,
        } as SessionData,
        AccountType.Organizer
      )
    ).toBe(false);
  });

});

// --------------------------------------------------
// canAccessEvent
// --------------------------------------------------

describe("canAccessEvent", () => {

  it("Organizer puede acceder a un evento propio", () => {
    const session = createAccountSession(
      AccountType.Organizer,
      10
    );

    expect(
      canAccessEvent(session, 100, 10)
    ).toBe(true);
  });

  it("Organizer no puede acceder a un evento de otra cuenta", () => {
    const session = createAccountSession(
      AccountType.Organizer,
      10
    );

    expect(
      canAccessEvent(session, 100, 20)
    ).toBe(false);
  });

  it("Partner puede acceder a un evento propio", () => {
    const session = createAccountSession(
      AccountType.Partner,
      20
    );

    expect(
      canAccessEvent(session, 100, 20)
    ).toBe(true);
  });

  it("Partner no puede acceder a un evento de otra cuenta", () => {
    const session = createAccountSession(
      AccountType.Partner,
      20
    );

    expect(
      canAccessEvent(session, 100, 10)
    ).toBe(false);
  });

  it("Webmaster puede acceder a cualquier evento", () => {
    const session = createAccountSession(
      AccountType.Webmaster,
      99
    );

    expect(
      canAccessEvent(session, 100, 10)
    ).toBe(true);
  });

  it("EventEditor puede acceder a su evento", () => {
    const session = createEventEditorSession(100);

    expect(
      canAccessEvent(session, 100, 10)
    ).toBe(true);
  });

  it("EventEditor no puede acceder a otro evento", () => {
    const session = createEventEditorSession(100);

    expect(
      canAccessEvent(session, 200, 10)
    ).toBe(false);
  });

  it("rechaza un eventId inválido", () => {
    const session = createAccountSession(
      AccountType.Organizer,
      10
    );

    expect(
      canAccessEvent(session, 0, 10)
    ).toBe(false);
  });

  it("rechaza un ownerAccountId inválido", () => {
    const session = createAccountSession(
      AccountType.Organizer,
      10
    );

    expect(
      canAccessEvent(session, 100, 0)
    ).toBe(false);
  });

  it("rechaza una sesión inválida", () => {
    expect(
      canAccessEvent(
        {
          type: SessionType.AccountLogin,
          accountId: 0,
          accountType: AccountType.Organizer,
        } as SessionData,
        100,
        10
      )
    ).toBe(false);
  });

});


// --------------------------------------------------
// FUNCIONES DE PROTECCIÓN
// --------------------------------------------------

describe("requireAccountSession", () => {

  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("permite Organizer", async () => {
    const session = createAccountSession(AccountType.Organizer);

    mockedGetCurrentSession.mockResolvedValue(session);

    expect(await requireAccountSession()).toEqual(session);
  });

  it("permite Partner", async () => {
    const session = createAccountSession(AccountType.Partner);

    mockedGetCurrentSession.mockResolvedValue(session);

    expect(await requireAccountSession()).toEqual(session);
  });

  it("permite Webmaster", async () => {
    const session = createAccountSession(AccountType.Webmaster);

    mockedGetCurrentSession.mockResolvedValue(session);

    expect(await requireAccountSession()).toEqual(session);
  });

  it("redirige al login si no existe sesión", async () => {
    mockedGetCurrentSession.mockResolvedValue(null);

    await expect(requireAccountSession())
      .rejects.toThrow("REDIRECT:/login");
  });

  it("deniega EventEditor", async () => {
    mockedGetCurrentSession.mockResolvedValue(
      createEventEditorSession()
    );

    await expect(requireAccountSession())
      .rejects.toThrow("NOT_FOUND");
  });

});

describe("requireAccountType", () => {

  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("permite Organizer en su área", async () => {
    const session = createAccountSession(AccountType.Organizer);

    mockedGetCurrentSession.mockResolvedValue(session);

    expect(
      await requireAccountType(AccountType.Organizer)
    ).toEqual(session);
  });

  it("deniega Organizer en área Partner", async () => {
    mockedGetCurrentSession.mockResolvedValue(
      createAccountSession(AccountType.Organizer)
    );

    await expect(
      requireAccountType(AccountType.Partner)
    ).rejects.toThrow("NOT_FOUND");
  });

  it("permite Partner en su área", async () => {
    const session = createAccountSession(AccountType.Partner);

    mockedGetCurrentSession.mockResolvedValue(session);

    expect(
      await requireAccountType(AccountType.Partner)
    ).toEqual(session);
  });

  it("deniega Partner en área Organizer", async () => {
    mockedGetCurrentSession.mockResolvedValue(
      createAccountSession(AccountType.Partner)
    );

    await expect(
      requireAccountType(AccountType.Organizer)
    ).rejects.toThrow("NOT_FOUND");
  });

  it("permite Webmaster en área Organizer", async () => {
    const session = createAccountSession(AccountType.Webmaster);

    mockedGetCurrentSession.mockResolvedValue(session);

    expect(
      await requireAccountType(AccountType.Organizer)
    ).toEqual(session);
  });

  it("permite Webmaster en área Partner", async () => {
    const session = createAccountSession(AccountType.Webmaster);

    mockedGetCurrentSession.mockResolvedValue(session);

    expect(
      await requireAccountType(AccountType.Partner)
    ).toEqual(session);
  });

  it("permite Webmaster en su propia área", async () => {
    const session = createAccountSession(AccountType.Webmaster);

    mockedGetCurrentSession.mockResolvedValue(session);

    expect(
      await requireAccountType(AccountType.Webmaster)
    ).toEqual(session);
  });

});

describe("requireEventEditorAccess", () => {

  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("permite EventEditor", async () => {
    const session = createEventEditorSession();

    mockedGetCurrentSession.mockResolvedValue(session);

    expect(await requireEventEditorAccess()).toEqual(session);
  });

  it("permite Webmaster conservando su identidad", async () => {
    const session = createAccountSession(AccountType.Webmaster);

    mockedGetCurrentSession.mockResolvedValue(session);

    const result = await requireEventEditorAccess();

    expect(result).toEqual(session);
    expect(result.accountType).toBe(AccountType.Webmaster);
  });

  it("deniega Organizer", async () => {
    mockedGetCurrentSession.mockResolvedValue(
      createAccountSession(AccountType.Organizer)
    );

    await expect(requireEventEditorAccess())
      .rejects.toThrow("NOT_FOUND");
  });

  it("deniega Partner", async () => {
    mockedGetCurrentSession.mockResolvedValue(
      createAccountSession(AccountType.Partner)
    );

    await expect(requireEventEditorAccess())
      .rejects.toThrow("NOT_FOUND");
  });

  it("redirige al login si no existe sesión", async () => {
    mockedGetCurrentSession.mockResolvedValue(null);

    await expect(requireEventEditorAccess())
      .rejects.toThrow("REDIRECT:/login");
  });

});

describe("requireWebmaster", () => {

  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("permite Webmaster", async () => {
    const session = createAccountSession(AccountType.Webmaster);

    mockedGetCurrentSession.mockResolvedValue(session);

    expect(await requireWebmaster()).toEqual(session);
  });

  it("deniega Organizer", async () => {
    mockedGetCurrentSession.mockResolvedValue(
      createAccountSession(AccountType.Organizer)
    );

    await expect(requireWebmaster())
      .rejects.toThrow("NOT_FOUND");
  });

  it("deniega Partner", async () => {
    mockedGetCurrentSession.mockResolvedValue(
      createAccountSession(AccountType.Partner)
    );

    await expect(requireWebmaster())
      .rejects.toThrow("NOT_FOUND");
  });

  it("deniega EventEditor", async () => {
    mockedGetCurrentSession.mockResolvedValue(
      createEventEditorSession()
    );

    await expect(requireWebmaster())
      .rejects.toThrow("NOT_FOUND");
  });

});