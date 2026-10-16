import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const loginInputSchema = z.object({
  email: z.string().trim().min(1).max(254),
  password: z.string().min(1).max(200),
});

export const adminLogin = createServerFn({ method: "POST" })
  .validator((input: unknown) => loginInputSchema.parse(input))
  .handler(async ({ data }) => {
    const { getRequestIP } = await import("@tanstack/react-start/server");
    const auth = await import("./auth.server");
    const { tooManyAttempts, registerFailure, resetAttempts } = await import("./rate-limit.server");

    const ip = getRequestIP({ xForwardedFor: true }) ?? "unknown";
    const retryAfter = tooManyAttempts(ip);
    if (retryAfter > 0) {
      throw new Error(`Too many attempts. Try again in ${retryAfter}s.`);
    }

    if (!auth.checkCredentials(data.email, data.password)) {
      registerFailure(ip);
      throw new Error("Invalid email or password");
    }

    resetAttempts(ip);
    auth.setAdminCookie(auth.createSessionToken());
    return { ok: true };
  });

export const adminLogout = createServerFn({ method: "POST" }).handler(async () => {
  const auth = await import("./auth.server");
  auth.clearAdminCookie();
  return { ok: true };
});

export const isCurrentUserAdmin = createServerFn({ method: "GET" }).handler(async () => {
  const auth = await import("./auth.server");
  return auth.isAdminRequest();
});
