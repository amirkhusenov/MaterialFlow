<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { getProductionHistory } from '../api/productions.api'

const history = ref([])
const meta = ref(null)
const page = ref(1)
const pageSize = 8

const loading = ref(false)
const errorMessage = ref('')

const searchQuery = ref('')
const periodFilter = ref('all')

function isInPeriod(dateValue) {
  if (periodFilter.value === 'all') {
    return true
  }

  const date = new Date(dateValue)

  if (Number.isNaN(date.getTime())) {
    return false
  }

  const now = new Date()

  if (periodFilter.value === 'today') {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    return date >= start
  }

  if (periodFilter.value === '7d') {
    const from = new Date(now)
    from.setDate(now.getDate() - 7)
    return date >= from
  }

  if (periodFilter.value === '30d') {
    const from = new Date(now)
    from.setDate(now.getDate() - 30)
    return date >= from
  }

  return true
}

const filteredHistory = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()

  return history.value.filter((item) => {
    const product = String(item.product ?? '').toLowerCase()
    const materialText = Array.isArray(item.materials)
      ? item.materials
          .map((material) => `${material.material ?? ''} ${material.unit ?? ''}`)
          .join(' ')
          .toLowerCase()
      : ''

    const matchesText = !query || product.includes(query) || materialText.includes(query)

    return matchesText && isInPeriod(item.created_at)
  })
})

const totalPages = computed(() => {
  if (meta.value?.last_page) {
    return Number(meta.value.last_page)
  }

  return Math.max(1, Math.ceil(filteredHistory.value.length / pageSize))
})

const visibleHistory = computed(() => {
  if (meta.value?.last_page) {
    return filteredHistory.value
  }

  const start = (page.value - 1) * pageSize
  const end = start + pageSize

  return filteredHistory.value.slice(start, end)
})

function formatDate(dateValue) {
  if (!dateValue) {
    return '—'
  }

  const date = new Date(dateValue)

  return date.toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function formatMaterials(materials) {
  if (!Array.isArray(materials) || !materials.length) {
    return 'Нет данных по расходу материалов'
  }

  return materials
    .map((item) => `${item.material}: ${Number(item.used_quantity).toFixed(3)} ${item.unit}`)
    .join(' · ')
}

async function loadHistory() {
  loading.value = true
  errorMessage.value = ''

  try {
    const response = await getProductionHistory(page.value)

    if (Array.isArray(response)) {
      history.value = response
      meta.value = null
      return
    }

    history.value = response.data ?? []
    meta.value = response.meta ?? null
  } catch (error) {
    errorMessage.value = error.response?.data?.message ?? 'Не удалось загрузить историю производства.'
  } finally {
    loading.value = false
  }
}

async function nextPage() {
  if (page.value >= totalPages.value) {
    return
  }

  page.value += 1

  if (meta.value?.last_page) {
    await loadHistory()
  }
}

async function prevPage() {
  if (page.value <= 1) {
    return
  }

  page.value -= 1

  if (meta.value?.last_page) {
    await loadHistory()
  }
}

watch([searchQuery, periodFilter], () => {
  if (!meta.value?.last_page) {
    page.value = 1
  }
})

onMounted(loadHistory)
</script>

<template>
  <section class="page-view">
    <header class="section-head">
      <div>
        <h2 class="section-title">История производственных операций</h2>
        <p class="section-note">
          Хронология запусков: изделие, объём выпуска, время операции и расход материалов.
        </p>
      </div>
      <span class="info-pill">{{ filteredHistory.length }} из {{ history.length }}</span>
    </header>

    <section class="panel">
      <h3 class="panel-title">Лента операций</h3>
      <p class="panel-note">Данные поступают из endpoint `GET /productions/history`.</p>

      <div class="filter-toolbar">
        <label class="search-input-wrap">
          <input
            v-model="searchQuery"
            class="input"
            type="text"
            placeholder="Поиск по изделию или материалу"
          />
        </label>

        <div class="segmented-control" role="tablist" aria-label="Период истории">
          <button
            type="button"
            class="segmented-option"
            :class="{ 'segment-active': periodFilter === 'all' }"
            @click="periodFilter = 'all'"
          >
            Всё время
          </button>
          <button
            type="button"
            class="segmented-option"
            :class="{ 'segment-active': periodFilter === 'today' }"
            @click="periodFilter = 'today'"
          >
            Сегодня
          </button>
          <button
            type="button"
            class="segmented-option"
            :class="{ 'segment-active': periodFilter === '7d' }"
            @click="periodFilter = '7d'"
          >
            7 дней
          </button>
          <button
            type="button"
            class="segmented-option"
            :class="{ 'segment-active': periodFilter === '30d' }"
            @click="periodFilter = '30d'"
          >
            30 дней
          </button>
        </div>
      </div>

      <p class="filter-note">Фильтры работают без перезагрузки страницы.</p>

      <p v-if="errorMessage" class="error" style="margin-top: 12px;">{{ errorMessage }}</p>

      <div v-else-if="loading" class="loading" style="margin-top: 12px;">Загрузка истории...</div>

      <div v-else-if="!history.length" class="empty" style="margin-top: 12px;">
        История пока пуста.
      </div>

      <div v-else-if="!visibleHistory.length" class="empty" style="margin-top: 12px;">
        По заданному фильтру записей нет.
      </div>

      <div v-else class="table-wrap" style="margin-top: 12px;">
        <table class="table table-animated">
          <thead>
            <tr>
              <th>Изделие</th>
              <th>Количество</th>
              <th>Дата</th>
              <th>Расход материалов</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(item, index) in visibleHistory"
              :key="item.id"
              :style="{ '--row-index': index }"
            >
              <td>{{ item.product }}</td>
              <td>{{ Number(item.quantity).toFixed(3) }}</td>
              <td>{{ formatDate(item.created_at) }}</td>
              <td>{{ formatMaterials(item.materials) }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="history.length" class="pagination" style="margin-top: 12px;">
        <button class="btn btn-ghost btn-mini" type="button" :disabled="page <= 1" @click="prevPage">
          Назад
        </button>
        <span class="info-pill">Страница {{ page }} из {{ totalPages }}</span>
        <button
          class="btn btn-ghost btn-mini"
          type="button"
          :disabled="page >= totalPages"
          @click="nextPage"
        >
          Вперёд
        </button>
      </div>
    </section>
  </section>
</template>
