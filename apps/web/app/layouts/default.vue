<script setup lang="ts">
import { useAuthStore } from "~/stores/auth";

const auth = useAuthStore();
const route = useRoute();

interface NavLink {
  to: string;
  label: string;
  roles?: Array<"participant" | "manager">;
}

const links: NavLink[] = [
  { to: "/", label: "Inicio" },
  { to: "/entries/new", label: "Registrar entrega", roles: ["participant"] },
  { to: "/entries/mine", label: "Mis entregas", roles: ["participant"] },
  { to: "/points", label: "Mis puntos", roles: ["participant"] },
  { to: "/entries/pending", label: "Entregas pendientes", roles: ["manager"] },
  { to: "/ranking", label: "Ranking", roles: ["participant", "manager"] },
  { to: "/history", label: "Historial" },
  { to: "/materials", label: "Materiales" },
];

const visibleLinks = computed(() =>
  links.filter(
    (link) => !link.roles || (auth.user && link.roles.includes(auth.user.role)),
  ),
);

const roleLabel = computed(() =>
  auth.user?.role === "manager" ? "Encargado" : "Participante",
);

const initial = computed(() => auth.user?.name?.charAt(0).toUpperCase() ?? "");

async function onLogout() {
  auth.logout();
  await navigateTo("/login");
}
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <header class="border-b border-gray-200 bg-white">
      <div class="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <NuxtLink to="/" class="flex items-center gap-2">
          <span class="flex h-8 w-8 items-center justify-center rounded-lg bg-green-600 text-white">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              class="h-5 w-5"
            >
              <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
              <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
            </svg>
          </span>
          <span class="text-lg font-semibold tracking-tight">EcoPoints</span>
        </NuxtLink>

        <div v-if="auth.user" class="flex items-center gap-3">
          <div class="hidden text-right leading-tight sm:block">
            <p class="text-sm font-medium">{{ auth.user.name }}</p>
            <p class="text-xs text-gray-500">{{ roleLabel }}</p>
          </div>
          <span
            class="flex h-9 w-9 items-center justify-center rounded-full bg-green-100 text-sm font-semibold text-green-700"
          >
            {{ initial }}
          </span>
          <button
            class="rounded-lg border border-gray-200 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50"
            @click="onLogout"
          >
            Salir
          </button>
        </div>
      </div>

      <nav v-if="auth.user" class="mx-auto max-w-6xl overflow-x-auto px-6">
        <ul class="flex gap-1">
          <li v-for="link in visibleLinks" :key="link.to">
            <NuxtLink
              :to="link.to"
              class="block whitespace-nowrap border-b-2 px-3 py-3 text-sm font-medium transition-colors"
              :class="
                route.path === link.to
                  ? 'border-green-600 text-green-700'
                  : 'border-transparent text-gray-500 hover:text-gray-900'
              "
            >
              {{ link.label }}
            </NuxtLink>
          </li>
        </ul>
      </nav>
    </header>

    <main class="mx-auto w-full max-w-6xl flex-1 px-6 py-8">
      <slot />
    </main>

    <footer class="py-6 text-center text-sm text-gray-400">
      Proyecto de Cómputo en la Nube
    </footer>
  </div>
</template>