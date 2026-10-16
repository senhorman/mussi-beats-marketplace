import { createServerFn } from "@tanstack/react-start";

export const adminLogin = createServerFn({ method: "POST" })
  .validator((input: { email: string; password: string }) => input)
  .handler(async ({ data }) => {
    const auth = await import("./auth.server");
    if (!auth.checkCredentials(data.email, data.password)) {
      throw new Error("Invalid email or password");
    }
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
