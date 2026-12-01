import { describe, it, expect, beforeEach } from "vitest";
import { registerEndpoint } from "@nuxt/test-utils/runtime";
import { createError } from "h3";
import { setActivePinia, createPinia } from "pinia";
import { usePointsStore } from "~/stores/points";

describe("store de puntos", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it("carga el total y los movimientos", async () => {
    registerEndpoint("/api/points/me", () => ({
      total: 6,
      movements: [
        { id: 1, entry_id: 1, points: 6, material_name: "Papel y cartón", unit: "kg", quantity: 3, created_at: "2026-11-21T00:00:00.000Z" },
      ],
    }));

    const store = usePointsStore();
    await store.fetchPoints();

    expect(store.total).toBe(6);
    expect(store.movements).toHaveLength(1);
    expect(store.error).toBeNull();
    expect(store.loading).toBe(false);
  });

  it("muestra un mensaje de error si el servidor falla", async () => {
    registerEndpoint("/api/points/me", () => {
      throw createError({ statusCode: 500, statusMessage: "Error" });
    });

    const store = usePointsStore();
    await store.fetchPoints();

    expect(store.error).toBe("Hubo un problema en el servidor. Intenta de nuevo.");
    expect(store.movements).toHaveLength(0);
  });
});