<script setup>
import { ref, reactive, onMounted } from 'vue'
import {
  getMaterials,
  createMaterial,
  updateMaterial,
  deleteMaterial,
} from '../api/materials.api'

const materials = ref([])
const loading = ref(true)
const editingId = ref(null)

const form = reactive({
  name: '',
  unit: '',
  quantity: '',
  min_quantity: '',
})

async function loadMaterials() {
  loading.value = true
  materials.value = await getMaterials()
  loading.value = false
}

function resetForm() {
  form.name = ''
  form.unit = ''
  form.quantity = ''
  form.min_quantity = ''
  editingId.value = null
}

async function submitForm() {
  const payload = {
    name: form.name,
    unit: form.unit,
    quantity: Number(form.quantity),
    min_quantity: Number(form.min_quantity),
  }

  if (editingId.value) {
    await updateMaterial(editingId.value, payload)
  } else {
    await createMaterial(payload)
  }

  resetForm()
  await loadMaterials()
}

function editMaterial(material) {
  editingId.value = material.id
  form.name = material.name
  form.unit = material.unit
  form.quantity = material.quantity
  form.min_quantity = material.min_quantity
}

async function removeMaterial(id) {
  if (!confirm('Удалить материал?')) return
  await deleteMaterial(id)
  await loadMaterials()
}

onMounted(loadMaterials)
</script>

<template>
  <div>
    <h1>Материалы</h1>

    <!-- ФОРМА -->
    <form @submit.prevent="submitForm" style="margin-bottom: 20px;">
      <div>
        <input
          v-model="form.name"
          type="text"
          placeholder="Название материала"
          required
        />
      </div>

      <div>
        <input
          v-model="form.unit"
          type="text"
          placeholder="Единица измерения (кг, м, рул)"
          required
        />
      </div>

      <div>
        <input
          v-model="form.quantity"
          type="number"
          step="0.001"
          placeholder="Количество"
          required
        />
      </div>

      <div>
        <input
          v-model="form.min_quantity"
          type="number"
          step="0.001"
          placeholder="Минимум"
          required
        />
      </div>

      <button type="submit">
        {{ editingId ? 'Сохранить' : 'Добавить' }}
      </button>

      <button
        type="button"
        v-if="editingId"
        @click="resetForm"
      >
        Отмена
      </button>
    </form>

    <!-- СПИСОК -->
    <div v-if="loading">Загрузка...</div>

    <table v-else border="1" cellpadding="6">
      <thead>
        <tr>
          <th>Название</th>
          <th>Количество</th>
          <th>Минимум</th>
          <th>Ед.</th>
          <th></th>
        </tr>
      </thead>

      <tbody>
        <tr v-for="m in materials" :key="m.id">
          <td>{{ m.name }}</td>
          <td>{{ m.quantity }}</td>
          <td>{{ m.min_quantity }}</td>
          <td>{{ m.unit }}</td>
          <td>
            <button @click="editMaterial(m)">✏</button>
            <button @click="removeMaterial(m.id)">🗑</button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
