/**
 * NothiSetu Phase 2.1 Typed API Adapter
 * Supports NEXT_PUBLIC_API_MODE=mock|live without silently falling back to mock on live errors.
 */

export const API_MODE: "mock" | "live" =
  process.env.NEXT_PUBLIC_API_MODE === "live" ? "live" : "mock";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080/api/v1";

export class ApiError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message?: string) {
    super(message || code);
    this.status = status;
    this.code = code;
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    credentials: "include",
  });

  if (!res.ok) {
    let code = `HTTP_${res.status}`;
    try {
      const errBody = (await res.json()) as { code?: string };
      if (errBody.code) code = errBody.code;
    } catch {
      // ignore parse errors
    }
    throw new ApiError(res.status, code);
  }

  if (res.status === 204) {
    return undefined as T;
  }
  return (await res.json()) as T;
}

export const nothiSetuApi = {
  getPublicHealth: () =>
    apiRequest<{
      status: string;
      database: string;
      mode: string;
      expectedDatasetSize: number;
      actualCitizenCount: number;
      datasetReady: boolean;
    }>("/public/health"),

  // Registration
  registerStart: (payload: {
    identifierType: "nid" | "brn";
    identifier: string;
    password: string;
    confirmPassword: string;
  }) =>
    apiRequest<{
      flowId: string;
      nextStep: "phone";
      eligiblePhones: { masked: string }[];
    }>("/auth/register/start", { method: "POST", body: JSON.stringify(payload) }),

  registerPhone: (payload: { flowId: string; mobile: string }) =>
    apiRequest<{
      flowId: string;
      nextStep: "otp";
      maskedMobile: string;
      demoMode?: boolean;
      demoOtpHint?: string;
    }>("/auth/register/phone", { method: "POST", body: JSON.stringify(payload) }),

  registerVerify: (payload: { flowId: string; otp: string }) =>
    apiRequest<{
      accountId: string;
      citizenId: string;
      maskedMobile: string;
      nextStep: "login";
    }>("/auth/register/verify", { method: "POST", body: JSON.stringify(payload) }),

  // Login & OTP
  loginStart: (payload: {
    identifierType: "nid" | "brn" | "mobile";
    identifier: string;
    password: string;
  }) =>
    apiRequest<{
      flowId: string;
      nextStep: "identify" | "verify-phone";
      ambiguous?: boolean;
      citizenId?: string;
      maskedMobile?: string;
    }>("/auth/login/start", { method: "POST", body: JSON.stringify(payload) }),

  loginIdentify: (payload: { flowId: string; identifier: string }) =>
    apiRequest<{ flowId: string; nextStep: "verify-phone"; maskedMobile: string }>(
      "/auth/login/identify",
      { method: "POST", body: JSON.stringify(payload) },
    ),

  loginVerifyPhone: (payload: { flowId: string; middleSeven: string }) =>
    apiRequest<{
      flowId: string;
      nextStep: "otp";
      maskedMobile: string;
      demoMode?: boolean;
      demoOtpHint?: string;
    }>("/auth/login/phone", { method: "POST", body: JSON.stringify(payload) }),

  loginVerifyOtp: (payload: { flowId: string; otp: string }) =>
    apiRequest<{
      sessionToken: string;
      citizenId: string;
      role: "citizen";
      consentRequired: boolean;
    }>("/auth/login/verify", { method: "POST", body: JSON.stringify(payload) }),

  resendOtp: (payload: { flowId: string }) =>
    apiRequest<{ flowId: string; resent: boolean; demoOtpHint?: string }>(
      "/auth/otp/resend",
      { method: "POST", body: JSON.stringify(payload) },
    ),

  logout: (sessionToken: string) =>
    apiRequest<void>("/auth/logout", {
      method: "POST",
      headers: { "X-Session-Token": sessionToken },
    }),

  // Recovery
  recoveryStart: (payload: { identifier: string; mobile: string }) =>
    apiRequest<{ flowId: string; maskedMobile: string; demoOtpHint?: string }>(
      "/auth/recovery/start",
      { method: "POST", body: JSON.stringify(payload) },
    ),

  recoveryReset: (payload: {
    flowId: string;
    otp: string;
    newPassword: string;
    confirmPassword: string;
  }) =>
    apiRequest<{ status: string; sessionsRevoked: boolean }>(
      "/auth/recovery/reset",
      { method: "POST", body: JSON.stringify(payload) },
    ),

  // Consent & Upgrade
  saveConsents: (
    citizenId: string,
    payload: { requiredGranted: boolean; optionalAiGranted: boolean },
  ) =>
    apiRequest<{ consentAccepted: boolean; policyVersion: string }>(
      "/me/consents",
      {
        method: "POST",
        headers: { "X-Citizen-Id": citizenId },
        body: JSON.stringify(payload),
      },
    ),

  upgradeBrnToNid: (citizenId: string, nid: string) =>
    apiRequest<{ citizenId: string; accountId: string; upgraded: boolean }>(
      "/me/identity/upgrade/verify",
      {
        method: "POST",
        headers: { "X-Citizen-Id": citizenId },
        body: JSON.stringify({ nid }),
      },
    ),

  // Staff & Admin
  staffLogin: (payload: { staffId: string; password: string; role: string }) =>
    apiRequest<{
      role: "officer" | "admin";
      userId: string;
      staffId: string;
      nameBn: string;
      nameEn: string;
    }>("/staff/auth/login", { method: "POST", body: JSON.stringify(payload) }),

  getAdminDashboard: () =>
    apiRequest<{
      expectedDatasetSize: number;
      actualCitizensCount: number;
      actualDocumentsCount: number;
      registeredAccountsCount: number;
      datasetReady: boolean;
    }>("/admin/dashboard"),

  setuAsk: (citizenId: string, question: string, locale: "bn" | "en") =>
    apiRequest<{
      citizenId: string;
      refused: boolean;
      mode: string;
      engineVersion?: string;
      answerBn: string;
      answerEn: string;
      sourceRefs: { sourceId: string; version: string; title?: string }[];
      error?: string;
    }>("/me/assistant/ask", {
      method: "POST",
      headers: { "X-Citizen-Id": citizenId },
      body: JSON.stringify({ question, locale }),
    }),
};
