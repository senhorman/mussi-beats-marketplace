import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { deleteCookie, getCookie, setCookie } from "@tanstack/react-start/server";

// Server-only helpers for the single-owner admin session. Turso has no auth, so
// the admin logs in with a password and receives an HMAC-signed session cookie.
const COOKIE_NAME = "mussi_admin";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days
const ROLE = "admin";

function sessionSecret(): string {
  const secret = process.env["SESSION_SECRET"];
  if (!secret) throw new Error("Missing SESSION_SECRET environment variable");
  return secret;
}

function sign(payload: string): string {
  return createHmac("sha256", sessionSecret()).update(payload).digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const da = createHash("sha256").update(a, "utf8").digest();
  const db = createHash("sha256").update(b, "utf8").digest();
  return timingSafeEqual(da, db);
}

export function checkCredentials(email: string, password: string): boolean {
  const expectedEmail = (process.env["ADMIN_EMAIL"] ?? "").trim().toLowerCase();
  const expectedPassword = process.env["ADMIN_PASSWORD"] ?? "";
  if (!expectedEmail || !expectedPassword) return false;
  return (
    safeEqual(email.trim().toLowerCase(), expectedEmail) && safeEqual(password, expectedPassword)
  );
}

export function createSessionToken(): string {
  const expiresAt = Date.now() + MAX_AGE_SECONDS * 1000;
  const payload = `${ROLE}.${expiresAt}`;
  return `${payload}.${sign(payload)}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [role, expiresAt, signature] = parts;
  if (role !== ROLE || !expiresAt || !signature) return false;
  if (!safeEqual(signature, sign(`${role}.${expiresAt}`))) return false;
  const expiry = Number(expiresAt);
  return Number.isFinite(expiry) && expiry > Date.now();
}

export function isAdminRequest(): boolean {
  return verifySessionToken(getCookie(COOKIE_NAME));
}

export function requireAdmin(): void {
  if (!isAdminRequest()) throw new Error("Unauthorized");
}

export function setAdminCookie(token: string): void {
  setCookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env["NODE_ENV"] === "production",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

export function clearAdminCookie(): void {
  deleteCookie(COOKIE_NAME, { path: "/" });
}
