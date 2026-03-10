<script setup>
import { computed, onMounted, ref, watch } from 'vue'

import MaterialsPage from './pages/MaterialsPage.vue'
import ProductsPage from './pages/ProductsPage.vue'
import ProductionPage from './pages/ProductionPage.vue'
import ProductionHistoryPage from './pages/ProductionHistoryPage.vue'

const tabs = [
  { id: 'materials', label: 'Материалы' },
  { id: 'products', label: 'Изделия' },
  { id: 'production', label: 'Производство' },
  { id: 'history', label: 'История' },
]

const page = ref('materials')

const pageMap = {
  materials: MaterialsPage,
  products: ProductsPage,
  production: ProductionPage,
  history: ProductionHistoryPage,
}

const activeView = computed(() => pageMap[page.value] ?? MaterialsPage)

const theme = ref('dark')

function applyTheme(value) {
  document.documentElement.setAttribute('data-theme', value)
}

function toggleTheme() {
  theme.value = theme.value === 'dark' ? 'light' : 'dark'
}

const themeButtonLabel = computed(() =>
  theme.value === 'dark' ? 'Светлая тема' : 'Тёмная тема',
)

onMounted(() => {
  const saved = localStorage.getItem('materialflow-theme')

  if (saved === 'light' || saved === 'dark') {
    theme.value = saved
  }

  applyTheme(theme.value)
})

watch(theme, (value) => {
  applyTheme(value)
  localStorage.setItem('materialflow-theme', value)
})
</script>

<template>
  <div class="app-shell">
    <header class="topbar">
      <div>
        <p class="eyebrow">MaterialFlow</p>
        <h1 class="hero-title">Управление производством</h1>
      </div>

      <button class="theme-switch" type="button" @click="toggleTheme">
        {{ themeButtonLabel }}
      </button>
    </header>

    <nav class="tab-grid">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        type="button"
        class="tab-card"
        :class="{ active: page === tab.id }"
        @click="page = tab.id"
      >
        {{ tab.label }}
      </button>
    </nav>

    <main class="page-shell">
      <component :is="activeView" />
    </main>
  </div>
</template>
