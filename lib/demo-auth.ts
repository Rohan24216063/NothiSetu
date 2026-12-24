/** Browser-only prototype. NOT a security boundary or production identity check. */
export type IDType = "birth" | "nid";
export type DemoUser = {
  type: IDType;
  id: string;
  mobile: string;
  hash: string;
  salt: string;
};
export type DemoSession = {
  type: IDType;
  id: string;
  demo: boolean;
  expires: number;
};
const ACCOUNTS = "nothisetu:demo:accounts:v1";
const SESSION = "nothisetu:demo:session:v1";
export const normalizeDigits = (s: string) =>
  s.replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d)));
export const validID = (type: IDType, id: string) =>
  type === "nid" ? /^(\d{10}|\d{17})$/.test(id) : /^\d{17}$/.test(id);
export const validMobile = (mobile: string) => /^01\d{9}$/.test(mobile);
export const passwordScore = (p: string) =>
  [
    p.length >= 8,
    /[A-Z]/.test(p) && /[a-z]/.test(p),
    /\d/.test(p),
    /[^A-Za-z0-9]/.test(p),
  ].filter(Boolean).length;
export async function digest(p: string, salt: string) {
  const bytes = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(salt + ":" + p),
  );
  return Array.from(new Uint8Array(bytes), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
}
export function accounts(): DemoUser[] {
  const value = JSON.parse(localStorage.getItem(ACCOUNTS) || "[]");
  if (!Array.isArray(value)) throw new Error("Storage invalid");
  return value;
}
export async function register(
  user: Omit<DemoUser, "hash" | "salt">,
  password: string,
) {
  const all = accounts();
  if (
    all.some((a) => a.id === user.id && a.type === user.type) ||
    (user.type === "nid" && user.id === "1234567890")
  )
    throw new Error("duplicate");
  const salt = crypto.randomUUID();
  all.push({ ...user, salt, hash: await digest(password, salt) });
  localStorage.setItem(ACCOUNTS, JSON.stringify(all));
}
export async function signIn(
  type: IDType,
  id: string,
  password: string,
  remember: boolean,
) {
  let ok = type === "nid" && id === "1234567890" && password === "Demo@1234";
  if (!ok) {
    const a = accounts().find((u) => u.type === type && u.id === id);
    ok = !!a && (await digest(password, a.salt)) === a.hash;
  }
  if (!ok) return false;
  const session: DemoSession = {
    type,
    id,
    demo: type === "nid" && id === "1234567890",
    expires: Date.now() + (remember ? 30 * 86400000 : 2 * 3600000),
  };
  localStorage.setItem(SESSION, JSON.stringify(session));
  return true;
}
export function getSession(): DemoSession | null {
  try {
    const s = JSON.parse(localStorage.getItem(SESSION) || "null");
    if (
      s &&
      (s.type === "nid" || s.type === "birth") &&
      validID(s.type, s.id) &&
      s.expires > Date.now()
    )
      return s;
  } catch {
    /* Invalid or unavailable storage. */
  }
  return null;
}
export function signOut() {
  localStorage.removeItem(SESSION);
}
export const maskID = (id: string) =>
  "•".repeat(Math.max(0, id.length - 4)) + id.slice(-4);
