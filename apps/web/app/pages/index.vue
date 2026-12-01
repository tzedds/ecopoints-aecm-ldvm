<script setup lang="ts">
import { useAuthStore } from "~/stores/auth";
import { usePointsStore } from "~/stores/points";
import { usePendingEntriesStore } from "~/stores/pendingEntries";

const auth = useAuthStore();
const points = usePointsStore();
const pending = usePendingEntriesStore();

const firstName = computed(() => auth.user?.name.split(" ")[0] ?? "");

const subtitle = computed(() =>
  auth.isManager
    ? "Revisa las entregas pendientes de los participantes."
    : "Cada entrega de material reciclable suma puntos.",
);

const approvedLabel = computed(() => {
  const n = points.movements.length;
  return `${n} ${n === 1 ? "entrega aprobada" : "entregas aprobadas"}`;
});

interface QuickAction {
  to: string;
  title: string;
  description: string;
}

const actions = computed<QuickAction[]>(() =>
  auth.isManager
    ? [
        { to: "/entries/pending", title: "Entregas pendientes", description: "Aprueba o rechaza las entregas de los participantes." },
        { to: "/history", title: "Historial", description: "Consulta todas las entregas y quién las validó." },
        { to: "/ranking", title: "Ranking", description: "Mira quién lleva más puntos." },
        { to: "/materials", title: "Materiales", description: "Revisa los materiales y sus puntos por unidad." },
      ]
    : [
        { to: "/entries/new", title: "Registrar entrega", description: "Reporta el material que reciclaste." },
        { to: "/entries/mine", title: "Mis entregas", description: "Revisa el estado de cada entrega." },
        { to: "/ranking", title: "Ranking", description: "Mira tu posición entre los participantes." },
        { to: "/materials", title: "Materiales", description: "Conoce qué materiales suman más puntos." },
      ],
);

onMounted(() => {
  if (auth.isManager) {
    pending.fetchPending();
  } else {
    points.fetchPoints();
  }
});
</script>

<template>
  <div class="space-y-8">
    <section>
      <h1 class="text-3xl font-semibold tracking-tight">Hola, {{ firstName }}</h1>
      <p class="mt-1 text-gray-500">{{ subtitle }}</p>
    </section>

    <div class="grid gap-6 lg:grid-cols-3">
      <section
        v-if="auth.isManager"
        class="rounded-2xl border border-gray-200 bg-white p-6"
      >
        <p class="text-sm font-medium text-gray-500">Entregas pendientes</p>
        <div v-if="pending.loading" class="mt-3 h-12 w-24 animate-pulse rounded bg-gray-100"></div>
        <p v-else-if="pending.error" class="mt-3 text-sm text-red-600">{{ pending.error }}</p>
        <template v-else>
          <p class="mt-2 text-5xl font-semibold tracking-tight text-green-700">
            {{ pending.items.length }}
          </p>
          <p class="mt-1 text-sm text-gray-500">por revisar</p>
        </template>
        <NuxtLink
          to="/entries/pending"
          class="mt-5 inline-block text-sm font-medium text-green-700 hover:underline"
        >
          Revisar ahora →
        </NuxtLink>
      </section>

      <section v-else class="rounded-2xl border border-gray-200 bg-white p-6">
        <p class="text-sm font-medium text-gray-500">Puntos acumulados</p>
        <div v-if="points.loading" class="mt-3 h-12 w-24 animate-pulse rounded bg-gray-100"></div>
        <p v-else-if="points.error" class="mt-3 text-sm text-red-600">{{ points.error }}</p>
        <template v-else>
          <p class="mt-2 text-5xl font-semibold tracking-tight text-green-700">
            {{ points.total }}
          </p>
          <p class="mt-1 text-sm text-gray-500">{{ approvedLabel }}</p>
        </template>
        <NuxtLink
          to="/points"
          class="mt-5 inline-block text-sm font-medium text-green-700 hover:underline"
        >
          Ver detalle →
        </NuxtLink>
      </section>

      <div class="grid gap-4 sm:grid-cols-2 lg:col-span-2">
        <NuxtLink
          v-for="action in actions"
          :key="action.to"
          :to="action.to"
          class="group rounded-2xl border border-gray-200 bg-white p-5 transition hover:border-green-300"
        >
          <h2 class="font-semibold">
            {{ action.title }}
            <span class="inline-block text-gray-300 transition group-hover:translate-x-1 group-hover:text-green-600">→</span>
          </h2>
          <p class="mt-1 text-sm text-gray-500">{{ action.description }}</p>
        </NuxtLink>
      </div>
    </div>
  </div>
</template>