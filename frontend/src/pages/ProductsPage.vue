<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { getMaterials } from '@/api/materials.api'
import {
  deleteProduct,
  getProductRecipe,
  getProducts,
  storeProduct,
  updateProduct,
} from '@/api/products.api'

const products = ref([])
const materials = ref([])
const selectedProduct = ref(null)
const loading = ref(false)
const saving = ref(false)
const errorMessage = ref('')

const form = reactive({
  name: '',
  recipe: [],
})

const recipeMaterialCount = computed(() => form.recipe.length)
const averageRecipe = computed(() => {
  if (!products.value.length) {
    return '0.0'
  }

  const sum = products.value.reduce((acc, product) => {
    const count = Array.isArray(product.materials) ? product.materials.length : 0
    return acc + count
  }, 0)

  return (sum / products.value.length).toFixed(1)
})

const isEditing = computed(() => selectedProduct.value !== null)

async function loadData() {
  loading.value = true
  errorMessage.value = ''

  try {
    const [productsData, materialsData] = await Promise.all([
      getProducts(),
      getMaterials(),
    ])

    products.value = productsData
    materials.value = materialsData
  } catch (error) {
    errorMessage.value = error.response?.data?.message ?? 'Не удалось загрузить изделия и материалы.'
  } finally {
    loading.value = false
  }
}

function resetForm() {
  selectedProduct.value = null
  form.name = ''
  form.recipe = []
}

function createNew() {
  resetForm()
}

async function selectProduct(product) {
  errorMessage.value = ''

  try {
    selectedProduct.value = product
    form.name = product.name

    const recipe = await getProductRecipe(product.id)

    form.recipe = (recipe.materials ?? []).map((item) => ({
      material_id: item.id,
      quantity_per_unit: Number(item.pivot?.quantity_per_unit ?? item.quantity_per_unit ?? 0),
    }))

    if (!form.recipe.length) {
      addMaterialRow()
    }
  } catch (error) {
    errorMessage.value = error.response?.data?.message ?? 'Не удалось загрузить рецепт изделия.'
  }
}

function addMaterialRow() {
  form.recipe.push({
    material_id: '',
    quantity_per_unit: 0.001,
  })
}

function removeMaterialRow(index) {
  form.recipe.splice(index, 1)
}

async function saveProduct() {
  saving.value = true
  errorMessage.value = ''

  try {
    if (!form.name.trim()) {
      throw new Error('Введите название изделия.')
    }

    const payloadMaterials = form.recipe
      .filter((row) => row.material_id)
      .map((row) => ({
        material_id: Number(row.material_id),
        quantity_per_unit: Number(row.quantity_per_unit),
      }))
      .filter((row) => row.quantity_per_unit > 0)

    if (!payloadMaterials.length) {
      throw new Error('Добавьте минимум один материал с корректным количеством.')
    }

    const payload = {
      name: form.name.trim(),
      materials: payloadMaterials,
    }

    if (isEditing.value) {
      await updateProduct(selectedProduct.value.id, payload)
    } else {
      await storeProduct(payload)
    }

    await loadData()
    resetForm()
  } catch (error) {
    errorMessage.value =
      error.response?.data?.message ?? error.message ?? 'Не удалось сохранить изделие.'
  } finally {
    saving.value = false
  }
}

async function removeProduct(product) {
  if (!confirm(`Удалить изделие "${product.name}"?`)) {
    return
  }

  errorMessage.value = ''

  try {
    await deleteProduct(product.id)
    await loadData()

    if (selectedProduct.value?.id === product.id) {
      resetForm()
    }
  } catch (error) {
    errorMessage.value = error.response?.data?.message ?? 'Не удалось удалить изделие.'
  }
}

onMounted(loadData)
</script>

<template>
  <section class="page-view">
    <header class="section-head">
      <div>
        <h2 class="section-title">Изделия и рецептуры</h2>
        <p class="section-note">
          Настройка состава изделия: какие материалы и в каком объёме нужны на 1 единицу.
        </p>
      </div>
      <span class="info-pill">{{ products.length }} изделий</span>
    </header>

    <div class="stats-grid">
      <article class="stat-card">
        <p class="stat-label">Позиции номенклатуры</p>
        <p class="stat-value">{{ products.length }}</p>
        <p class="stat-extra">Доступны для производства</p>
      </article>

      <article class="stat-card">
        <p class="stat-label">Средний рецепт</p>
        <p class="stat-value">{{ averageRecipe }}</p>
        <p class="stat-extra">Материалов на изделие</p>
      </article>

      <article class="stat-card">
        <p class="stat-label">Материалов в форме</p>
        <p class="stat-value">{{ recipeMaterialCount }}</p>
        <p class="stat-extra">Строк в текущем рецепте</p>
      </article>
    </div>

    <p v-if="errorMessage" class="error">{{ errorMessage }}</p>

    <div class="layout-split">
      <aside class="panel">
        <h3 class="panel-title">Список изделий</h3>
        <p class="panel-note">Выберите изделие для редактирования или создайте новое.</p>

        <div class="actions" style="margin-top: 12px;">
          <button class="btn btn-primary" type="button" @click="createNew">Новое изделие</button>
        </div>

        <div v-if="loading" class="loading" style="margin-top: 12px;">Загрузка изделий...</div>
        <div v-else-if="!products.length" class="empty" style="margin-top: 12px;">
          Список пуст.
        </div>

        <div v-else class="list-panel">
          <article
            v-for="product in products"
            :key="product.id"
            class="list-item"
            :class="{ active: selectedProduct?.id === product.id }"
          >
            <button
              type="button"
              class="btn btn-ghost btn-mini"
              style="text-align: left; flex: 1;"
              @click="selectProduct(product)"
            >
              <strong>{{ product.name }}</strong>
              <div class="list-meta">Рецепт: {{ product.materials?.length ?? 0 }} материалов</div>
            </button>

            <button class="btn btn-mini btn-danger" type="button" @click="removeProduct(product)">
              Удалить
            </button>
          </article>
        </div>
      </aside>

      <section class="panel">
        <h3 class="panel-title">
          {{ isEditing ? `Редактирование: ${selectedProduct?.name}` : 'Создание нового изделия' }}
        </h3>
        <p class="panel-note">Сформируйте рецепт и сохраните карточку изделия.</p>

        <form class="form-grid" @submit.prevent="saveProduct">
          <label class="form-row">
            <span class="label">Название изделия</span>
            <input
              v-model="form.name"
              class="input"
              type="text"
              placeholder="Например: Дверной блок"
              required
            />
          </label>

          <div class="actions">
            <button class="btn btn-secondary" type="button" @click="addMaterialRow">
              Добавить материал в рецепт
            </button>
          </div>

          <div v-if="!form.recipe.length" class="empty">
            Рецепт пуст. Добавьте минимум одну строку.
          </div>

          <div v-else class="recipe-stack">
            <div v-for="(row, index) in form.recipe" :key="index" class="recipe-row">
              <select v-model="row.material_id" class="select" required>
                <option value="">Выберите материал</option>
                <option v-for="material in materials" :key="material.id" :value="material.id">
                  {{ material.name }} ({{ material.unit }})
                </option>
              </select>

              <input
                v-model.number="row.quantity_per_unit"
                class="input"
                type="number"
                min="0.001"
                step="0.001"
                required
              />

              <button class="btn btn-mini btn-danger" type="button" @click="removeMaterialRow(index)">
                Удалить
              </button>
            </div>
          </div>

          <div class="actions">
            <button class="btn btn-primary" type="submit" :disabled="saving">
              {{ isEditing ? 'Сохранить изменения' : 'Создать изделие' }}
            </button>
            <button class="btn btn-ghost" type="button" :disabled="saving" @click="resetForm">
              Сбросить
            </button>
          </div>
        </form>
      </section>
    </div>
  </section>
</template>
