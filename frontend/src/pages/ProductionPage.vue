<script setup>
import { computed, onMounted, ref } from 'vue'
import http from '@/api/http'
import { getProducts } from '@/api/products.api'
import { produce } from '@/api/productions.api'

const products = ref([])
const selectedProductId = ref('')
const quantity = ref(1)

const materialsNeeded = ref([])
const canProduce = ref(false)
const notifications = ref([])

const loadingProducts = ref(false)
const loadingCalculation = ref(false)
const loadingProduction = ref(false)
const errorMessage = ref('')

const selectedProduct = computed(() =>
  products.value.find((product) => Number(product.id) === Number(selectedProductId.value)) ?? null,
)

const lowCount = computed(
  () => materialsNeeded.value.filter((item) => item.is_enough === false).length,
)

async function loadProducts() {
  loadingProducts.value = true
  errorMessage.value = ''

  try {
    products.value = await getProducts()
  } catch (error) {
    errorMessage.value = error.response?.data?.message ?? 'Не удалось загрузить список изделий.'
  } finally {
    loadingProducts.value = false
  }
}

async function calculate() {
  if (!selectedProduct.value) {
    errorMessage.value = 'Выберите изделие для расчёта.'
    return
  }

  if (Number(quantity.value) <= 0) {
    errorMessage.value = 'Количество должно быть больше нуля.'
    return
  }

  loadingCalculation.value = true
  errorMessage.value = ''

  try {
    const response = await http.post('/production/calculate', {
      product_id: Number(selectedProductId.value),
      quantity: Number(quantity.value),
    })

    const payload = response.data?.data ?? {}
    materialsNeeded.value = payload.materials ?? []
    canProduce.value = Boolean(payload.can_produce)
  } catch (error) {
    errorMessage.value = error.response?.data?.message ?? 'Не удалось рассчитать потребность в материалах.'
  } finally {
    loadingCalculation.value = false
  }
}

async function produceProduct() {
  if (!selectedProduct.value) {
    errorMessage.value = 'Выберите изделие перед запуском производства.'
    return
  }

  loadingProduction.value = true
  errorMessage.value = ''

  try {
    const result = await produce(Number(selectedProductId.value), Number(quantity.value))
    notifications.value = result.notifications ?? []

    await loadProducts()
    await calculate()
  } catch (error) {
    errorMessage.value = error.response?.data?.message ?? 'Операция производства завершилась с ошибкой.'
  } finally {
    loadingProduction.value = false
  }
}

onMounted(loadProducts)
</script>

<template>
  <section class="page-view">
    <header class="section-head">
      <div>
        <h2 class="section-title">Производственный запуск</h2>
        <p class="section-note">
          Рассчитайте потребность в материалах и запускайте выпуск партии только при достаточном остатке.
        </p>
      </div>
      <span class="info-pill">{{ products.length }} изделий в каталоге</span>
    </header>

    <div class="stats-grid">
      <article class="stat-card">
        <p class="stat-label">Выбранное изделие</p>
        <p class="stat-value">{{ selectedProduct?.name ?? '—' }}</p>
        <p class="stat-extra">Позиция для текущего расчёта</p>
      </article>

      <article class="stat-card">
        <p class="stat-label">Плановый объём</p>
        <p class="stat-value">{{ Number(quantity || 0).toFixed(3) }}</p>
        <p class="stat-extra">Количество к выпуску</p>
      </article>

      <article class="stat-card">
        <p class="stat-label">Недостающие материалы</p>
        <p class="stat-value">{{ lowCount }}</p>
        <p class="stat-extra">Строки с нехваткой после расчёта</p>
      </article>
    </div>

    <p v-if="errorMessage" class="error">{{ errorMessage }}</p>

    <section class="panel">
      <h3 class="panel-title">Параметры производства</h3>
      <p class="panel-note">Выберите изделие и количество партии, затем выполните расчёт.</p>

      <div class="form-grid" style="margin-top: 12px;">
        <div class="form-row inline">
          <label class="form-row">
            <span class="label">Изделие</span>
            <select v-model="selectedProductId" class="select" :disabled="loadingProducts">
              <option value="">Выберите изделие</option>
              <option v-for="product in products" :key="product.id" :value="product.id">
                {{ product.name }}
              </option>
            </select>
          </label>

          <label class="form-row">
            <span class="label">Количество</span>
            <input
              v-model.number="quantity"
              class="input"
              type="number"
              min="0.001"
              step="0.001"
            />
          </label>
        </div>

        <div class="actions">
          <button
            class="btn btn-secondary"
            type="button"
            :disabled="loadingCalculation || loadingProducts"
            @click="calculate"
          >
            {{ loadingCalculation ? 'Расчёт...' : 'Рассчитать потребность' }}
          </button>

          <button
            class="btn btn-primary"
            type="button"
            :disabled="!canProduce || loadingProduction || loadingCalculation"
            @click="produceProduct"
          >
            {{ loadingProduction ? 'Выпуск...' : 'Запустить производство' }}
          </button>
        </div>
      </div>
    </section>

    <section class="panel">
      <h3 class="panel-title">Результат расчёта</h3>
      <p class="panel-note">Сверка требуемого и доступного объёма по каждому материалу.</p>

      <div v-if="loadingCalculation" class="loading" style="margin-top: 12px;">Идёт расчёт...</div>
      <div v-else-if="!materialsNeeded.length" class="empty" style="margin-top: 12px;">
        Выполните расчёт, чтобы увидеть детализацию.
      </div>

      <div v-else class="table-wrap" style="margin-top: 12px;">
        <table class="table table-animated">
          <thead>
            <tr>
              <th>Материал</th>
              <th>Требуется</th>
              <th>Доступно</th>
              <th>Статус</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(item, index) in materialsNeeded"
              :key="item.material_id"
              :style="{ '--row-index': index }"
            >
              <td>
                {{ item.material_name }}
                <div class="list-meta">{{ item.unit }}</div>
              </td>
              <td>{{ Number(item.needed_quantity).toFixed(3) }}</td>
              <td>{{ Number(item.available_quantity).toFixed(3) }}</td>
              <td>
                <span class="badge" :class="item.is_enough ? 'badge-success' : 'badge-danger'">
                  {{ item.is_enough ? 'Достаточно' : 'Недостаточно' }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section v-if="notifications.length" class="panel">
      <h3 class="panel-title">Уведомления системы</h3>
      <div class="notice-stack" style="margin-top: 12px;">
        <article
          v-for="(notification, index) in notifications"
          :key="index"
          class="notice"
          :class="notification.type"
        >
          {{ notification.message }}
        </article>
      </div>
    </section>
  </section>
</template>
