import { describe, it, expect, beforeEach } from "vitest";
import { registerEndpoint } from "@nuxt/test-utils/runtime";
import { setActivePinia, createPinia } from "pinia";
import { useAuthStore } from "~/stores/auth";

describe("store de sesión", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    useAuthStore().logout();
  });

  it("guarda el token y el usuario al iniciar sesión", async () => {
    registerEndpoint("/api/auth/login", {
      method: "POST",
      handler: () => ({
        token: "token-de-prueba",
        user: { id: 2, name: "Eli Encargado", email: "encargado@ecopoints.test", role: "manager" },
      }),
    });

    const auth = useAuthStore();
    await auth.login("encargado@ecopoints.test", "Demo1234!");

    expect(auth.isLoggedIn).toBe(true);
    expect(auth.token).toBe("token-de-prueba");
    expect(auth.isManager).toBe(true);
  });

  it("limpia la sesión al cerrar sesión", async () => {
    registerEndpoint("/api/auth/login", {
      method: "POST",
      handler: () => ({
        token: "abc",
        user: { id: 1, name: "Ana", email: "participante@ecopoints.test", role: "participant" },
      }),
    });

    const auth = useAuthStore();
    await auth.login("participante@ecopoints.test", "Demo1234!");
    auth.logout();

    expect(auth.isLoggedIn).toBe(false);
    expect(auth.user).toBeNull();
    expect(auth.isManager).toBe(false);
  });
});