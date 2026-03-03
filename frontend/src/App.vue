<script setup>
import { ref } from 'vue'

import MaterialsPage from './pages/MaterialsPage.vue'
import ProductsPage from './pages/ProductsPage.vue'
import ProductionPage from './pages/ProductionPage.vue'
import ProductionHistoryPage from './pages/ProductionHistoryPage.vue'

const page = ref('materials')
</script>

<template>
  <div>
    <nav style="margin-bottom: 20px;">
      <button @click="page = 'materials'">Материалы</button>
      <button @click="page = 'products'">Изделия</button>
      <button @click="page = 'production'">Производство</button>
      <button @click="page = 'history'">История</button>
    </nav>

    <MaterialsPage v-if="page === 'materials'" />
    <ProductsPage v-if="page === 'products'" />
    <ProductionPage v-if="page === 'production'" />
    <ProductionHistoryPage v-if="page === 'history'" />
  </div>
</template>
