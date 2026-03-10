<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import {
  createMaterial,
  deleteMaterial,
  getMaterials,
  updateMaterial,
} from '../api/materials.api'

const materials = ref([])
const loading = ref(false)
const submitting = ref(false)
const editingId = ref(null)
const errorMessage = ref('')

const searchQuery = ref('')
const stockFilter = ref('all')

const form = reactive({
  name: '',
  unit: '',
  quantity: '',
  min_quantity: '',
})

const lowMaterialsCount = computed(() =>
  materials.value.filter((item) => Number(item.quantity) <= Number(item.min_quantity)).length,
)

const totalMaterialMass = computed(() =>
  materials.value.reduce((sum, item) => sum + Number(item.quantity || 0), 0).toFixed(3),
)

const isEditing = computed(() => editingId.value !== null)

function isLow(item) {
  return Number(item.quantity) <= Number(item.min_quantity)
}

const filteredMaterials = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()

  return materials.value.filter((item) => {
    const name = String(item.name ?? '').toLowerCase()
    const unit = String(item.unit ?? '').toLowerCase()
    const textMatch = !query || name.includes(query) || unit.includes(query)

    if (!textMatch) {
      return false
    }

    if (stockFilter.value === 'low') {
      return isLow(item)
    }

    if (stockFilter.value === 'normal') {
      return !isLow(item)
    }

    return true
  })
})

async function loadMaterials() {
  loading.value = true
  errorMessage.value = ''

  try {
    materials.value = await getMaterials()
  } catch (error) {
    errorMessage.value = error.response?.data?.message ?? 'Не удалось загрузить материалы.'
  } finally {
    loading.value = false
  }
}

function resetForm() {
  form.name = ''
  form.unit = ''
  form.quantity = ''
  form.min_quantity = ''
  editingId.value = null
}

function editMaterial(material) {
  editingId.value = material.id
  form.name = material.name
  form.unit = material.unit
  form.quantity = material.quantity
  form.min_quantity = material.min_quantity
}

async function submitForm() {
  submitting.value = true
  errorMessage.value = ''

  const payload = {
    name: form.name.trim(),
    unit: form.unit.trim(),
    quantity: Number(form.quantity),
    min_quantity: Number(form.min_quantity),
  }

  try {
    if (isEditing.value) {
      await updateMaterial(editingId.value, payload)
    } else {
      await createMaterial(payload)
    }

    resetForm()
    await loadMaterials()
  } catch (error) {
    errorMessage.value = error.response?.data?.message ?? 'Не удалось сохранить материал.'
  } finally {
    submitting.value = false
  }
}

async function removeMaterial(id) {
  if (!confirm('Удалить материал?')) {
    return
  }

  errorMessage.value = ''

  try {
    await deleteMaterial(id)
    await loadMaterials()
  } catch (error) {
    errorMessage.value = error.response?.data?.message ?? 'Не удалось удалить материал.'
  }
}

onMounted(loadMaterials)
</script>

<template>
  <section class="page-view">
    <header class="section-head">
      <div>
        <h2 class="section-title">Склад материалов</h2>
        <p class="section-note">
          Управление остатками, единицами измерения и минимальными уровнями.
        </p>
      </div>
      <span class="info-pill">{{ filteredMaterials.length }} из {{ materials.length }}</span>
    </header>

    <div class="stats-grid">
      <article class="stat-card">
        <p class="stat-label">Всего материалов</p>
        <p class="stat-value">{{ materials.length }}</p>
        <p class="stat-extra">Активные складские карточки</p>
      </article>

      <article class="stat-card">
        <p class="stat-label">Критический остаток</p>
        <p class="stat-value">{{ lowMaterialsCount }}</p>
        <p class="stat-extra">Ниже минимального порога</p>
      </article>

      <article class="stat-card">
        <p class="stat-label">Суммарный объём</p>
        <p class="stat-value">{{ totalMaterialMass }}</p>
        <p class="stat-extra">Агрегированный остаток</p>
      </article>
    </div>

    <p v-if="errorMessage" class="error">{{ errorMessage }}</p>

    <div class="layout-split">
      <section class="panel">
        <h3 class="panel-title">
          {{ isEditing ? 'Редактирование материала' : 'Добавление материала' }}
        </h3>
        <p class="panel-note">
          Заполните поля и сохраните карточку материала.
        </p>

        <form class="form-grid" @submit.prevent="submitForm">
          <label class="form-row">
            <span class="label">Название</span>
            <input
              v-model="form.name"
              class="input"
              type="text"
              placeholder="Например: Листовая сталь"
              required
            />
          </label>

          <label class="form-row">
            <span class="label">Единица измерения</span>
            <input
              v-model="form.unit"
              class="input"
              type="text"
              placeholder="кг, м, шт"
              required
            />
          </label>

          <div class="form-row inline">
            <label class="form-row">
              <span class="label">Количество</span>
              <input
                v-model.number="form.quantity"
                class="input"
                type="number"
                min="0"
                step="0.001"
                placeholder="0.000"
                required
              />
            </label>

            <label class="form-row">
              <span class="label">Минимум</span>
              <input
                v-model.number="form.min_quantity"
                class="input"
                type="number"
                min="0"
                step="0.001"
                placeholder="0.000"
                required
              />
            </label>
          </div>

          <div class="actions">
            <button class="btn btn-primary" type="submit" :disabled="submitting">
              {{ isEditing ? 'Сохранить изменения' : 'Добавить материал' }}
            </button>

            <button
              v-if="isEditing"
              class="btn btn-ghost"
              type="button"
              :disabled="submitting"
              @click="resetForm"
            >
              Отмена
            </button>
          </div>
        </form>
      </section>

      <section class="panel">
        <h3 class="panel-title">Текущие остатки</h3>
        <p class="panel-note">Оперативная таблица для контроля складских уровней.</p>

        <div class="filter-toolbar">
          <label class="search-input-wrap">
            <input
              v-model="searchQuery"
              class="input"
              type="text"
              placeholder="Быстрый поиск по названию или единице"
            />
          </label>

          <div class="segmented-control" role="tablist" aria-label="Фильтр остатков">
            <button
              type="button"
              class="segmented-option"
              :class="{ 'segment-active': stockFilter === 'all' }"
              @click="stockFilter = 'all'"
            >
              Все
            </button>
            <button
              type="button"
              class="segmented-option"
              :class="{ 'segment-active': stockFilter === 'low' }"
              @click="stockFilter = 'low'"
            >
              Низкий остаток
            </button>
            <button
              type="button"
              class="segmented-option"
              :class="{ 'segment-active': stockFilter === 'normal' }"
              @click="stockFilter = 'normal'"
            >
              В норме
            </button>
          </div>
        </div>

        <p class="filter-note">Поиск и фильтр применяются мгновенно.</p>

        <div v-if="loading" class="loading">Загрузка материалов...</div>

        <div v-else-if="!materials.length" class="empty">
          Пока нет материалов. Добавьте первую запись.
        </div>

        <div v-else-if="!filteredMaterials.length" class="empty">
          По текущим фильтрам ничего не найдено.
        </div>

        <div v-else class="table-wrap">
          <table class="table table-animated">
            <thead>
              <tr>
                <th>Материал</th>
                <th>Остаток</th>
                <th>Минимум</th>
                <th>Статус</th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(item, index) in filteredMaterials"
                :key="item.id"
                :style="{ '--row-index': index }"
              >
                <td>
                  {{ item.name }}
                  <div class="list-meta">{{ item.unit }}</div>
                </td>
                <td>{{ Number(item.quantity).toFixed(3) }}</td>
                <td>{{ Number(item.min_quantity).toFixed(3) }}</td>
                <td>
                  <span
                    class="badge"
                    :class="isLow(item) ? 'badge-danger' : 'badge-success'"
                  >
                    {{ isLow(item) ? 'Низкий остаток' : 'Норма' }}
                  </span>
                </td>
                <td>
                  <div class="actions">
                    <button class="btn btn-mini btn-secondary" type="button" @click="editMaterial(item)">
                      Изменить
                    </button>
                    <button class="btn btn-mini btn-danger" type="button" @click="removeMaterial(item.id)">
                      Удалить
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  </section>
</template>
