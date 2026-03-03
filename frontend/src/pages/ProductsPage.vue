<script setup>
import { ref, reactive, onMounted } from 'vue'
import {
  getProducts,
  storeProduct,
  updateProduct,
  deleteProduct,
  getProductRecipe
} from '@/api/products.api'
import { getMaterials } from '@/api/materials.api'

const products = ref([])
const materials = ref([])

const selectedProduct = ref(null)
const isEditing = ref(false)

const form = reactive({
  name: '',
  recipe: []
})

async function loadData() {
  try {
    products.value = await getProducts()
    materials.value = await getMaterials()
  } catch (e) {
    console.error(e)
  }
}

function resetForm() {
  selectedProduct.value = null
  isEditing.value = false

  form.name = ''
  form.recipe = []
}

function createNew() {
  resetForm()
}

async function selectProduct(product) {
  try {
    selectedProduct.value = product
    isEditing.value = true
    form.name = product.name

    const recipe = await getProductRecipe(product.id)

    form.recipe = (recipe.materials ?? []).map(m => ({
      material_id: m.id,
      quantity_per_unit: m.pivot.quantity_per_unit
    }))
  } catch (e) {
    console.error(e)
  }
}

function addMaterialRow() {
  form.recipe.push({
    material_id: '',
    quantity_per_unit: 0
  })
}

function removeMaterialRow(index) {
  form.recipe.splice(index, 1)
}

async function saveProduct() {
  try {
    if (!form.name.trim()) {
      alert('Введите название')
      return
    }

    const materialsPayload = form.recipe
      .filter(r => r.material_id)
      .map(r => ({
        material_id: r.material_id,
        quantity_per_unit: r.quantity_per_unit
      }))

    if (!materialsPayload.length) {
      alert('Добавьте материалы')
      return
    }

    const payload = {
      name: form.name,
      materials: materialsPayload
    }

    if (isEditing.value && selectedProduct.value) {
      await updateProduct(selectedProduct.value.id, payload)
    } else {
      await storeProduct(payload)
    }

    await loadData()
    resetForm()

  } catch (e) {
    console.error(e)
    alert('Ошибка сохранения')
  }
}

async function removeProduct(product) {
  if (!confirm('Удалить изделие?')) return

  try {
    await deleteProduct(product.id)
    await loadData()
    resetForm()
  } catch (e) {
    console.error(e)
  }
}

onMounted(loadData)
</script>

<template>
  <div>

    <h1>Изделия</h1>

    <div style="display:flex; gap:40px">

      <!-- список -->
      <div style="width:300px">

        <button @click="createNew">
          + Новое изделие
        </button>

        <ul>
          <li
            v-for="p in products"
            :key="p.id"
          >
            <span @click="selectProduct(p)" style="cursor:pointer">
              {{ p.name }}
            </span>

            <button @click="removeProduct(p)">
              удалить
            </button>
          </li>
        </ul>

      </div>

      <!-- форма -->
      <div style="flex:1">

        <h2>
          {{ isEditing ? 'Редактирование' : 'Создание' }}
        </h2>

        <input
          v-model="form.name"
          placeholder="Название изделия"
        />

        <h3>Рецепт</h3>

        <div
          v-for="(row, index) in form.recipe"
          :key="index"
          style="display:flex; gap:10px; margin-bottom:6px"
        >

          <select v-model="row.material_id">
            <option value="">Материал</option>

            <option
              v-for="m in materials"
              :key="m.id"
              :value="m.id"
            >
              {{ m.name }} ({{ m.unit }})
            </option>

          </select>

          <input
            type="number"
            step="0.001"
            v-model.number="row.quantity_per_unit"
          />

          <button @click="removeMaterialRow(index)">
            ✕
          </button>

        </div>

        <button @click="addMaterialRow">
          + Материал
        </button>

        <br /><br />

        <button @click="saveProduct">
          Сохранить
        </button>

      </div>

    </div>

  </div>
</template>