import { describe, it, expect, beforeEach } from "vitest";
import { mountSuspended, registerEndpoint } from "@nuxt/test-utils/runtime";
import { flushPromises } from "@vue/test-utils";
import { setActivePinia, createPinia } from "pinia";
import PointsPage from "~/pages/points.vue";

describe("pantalla Mis puntos", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it("muestra el total y los movimientos", async () => {
    registerEndpoint("/api/points/me", () => ({
      total: 50,
      movements: [
        { id: 1, entry_id: 1, points: 50, material_name: "Plástico PET", unit: "kg", quantity: 10, created_at: "2026-11-21T00:00:00.000Z" },
      ],
    }));

    const wrapper = await mountSuspended(PointsPage);
    await flushPromises();

    expect(wrapper.text()).toContain("Puntos acumulados");
    expect(wrapper.text()).toContain("50");
    expect(wrapper.text()).toContain("Plástico PET");
  });

  it("muestra un mensaje cuando no hay puntos", async () => {
    registerEndpoint("/api/points/me", () => ({ total: 0, movements: [] }));

    const wrapper = await mountSuspended(PointsPage);
    await flushPromises();

    expect(wrapper.text()).toContain("Aún no tienes puntos");
  });
});