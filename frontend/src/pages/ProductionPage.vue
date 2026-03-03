<script setup>
import { ref, onMounted } from 'vue'
import { getProducts } from '../api/products.api'
import { produce } from '../api/productions.api'
import http from '@/api/http'

const products = ref([])
const selectedProduct = ref(null)
const quantity = ref(1)

const materialsNeeded = ref([])
const canProduce = ref(false)
const loading = ref(false)

const notifications = ref([])

function showNotifications(list) {

  notifications.value = list

  list.forEach(n => {

    if (n.type === 'success') {
      console.log('✅', n.message)
    }

    if (n.type === 'warning') {
      console.log('⚠️', n.message)
    }

    if (n.type === 'critical') {
      console.log('🚨', n.message)
    }

  })
}

async function loadProducts() {
  try {
    products.value = await getProducts()
  } catch (error) {
    console.error(error)
  }
}

async function calculate() {

  if (!selectedProduct.value) return

  loading.value = true

  try {

    const response = await http.post('/production/calculate', {
      product_id: selectedProduct.value.id,
      quantity: quantity.value
    })

    const data = response.data.data

    materialsNeeded.value = data.materials ?? []
    canProduce.value = data.can_produce ?? false

  } catch (error) {

    console.error(error)

  } finally {

    loading.value = false

  }
}

async function produceProduct() {

  if (!canProduce.value) return

  loading.value = true

  try {

    const result = await produce(
      selectedProduct.value.id,
      quantity.value
    )

    if (result.notifications) {
      showNotifications(result.notifications)
    }

    await loadProducts()
    await calculate()

  } catch (error) {

    console.error(error)

    alert(error.response?.data?.message ?? 'Ошибка производства')

  } finally {

    loading.value = false

  }
}

onMounted(loadProducts)
</script>

<template>

<div>

<h1>Производство</h1>

<select v-model="selectedProduct">

<option :value="null">Выберите изделие</option>

<option
v-for="p in products"
:key="p.id"
:value="p"
>
{{ p.name }}
</option>

</select>

<input
type="number"
step="0.001"
v-model.number="quantity"
/>

<button
@click="calculate"
:disabled="loading"
>
Рассчитать
</button>

<table v-if="materialsNeeded.length">

<thead>
<tr>
<th>Материал</th>
<th>Нужно</th>
<th>Есть</th>
<th>Достаточно</th>
</tr>
</thead>

<tbody>

<tr
v-for="m in materialsNeeded"
:key="m.material_id"
>

<td>{{ m.material_name }}</td>
<td>{{ m.needed_quantity }}</td>
<td>{{ m.available_quantity }}</td>
<td>{{ m.is_enough ? 'Да' : 'Нет' }}</td>

</tr>

</tbody>

</table>

<button
@click="produceProduct"
:disabled="!canProduce || loading"
>
Произвести
</button>


<div v-if="notifications.length" style="margin-top:20px">

<h3>Уведомления</h3>

<div
v-for="(n,index) in notifications"
:key="index"
:style="{
padding:'10px',
marginBottom:'6px',
borderRadius:'6px',
background:
  n.type==='success' ? '#e6ffed' :
  n.type==='warning' ? '#fff8e1' :
  '#ffe6e6'
}"
>

<span v-if="n.type==='success'">✅</span>
<span v-if="n.type==='warning'">⚠️</span>
<span v-if="n.type==='critical'">🚨</span>

{{ n.message }}

</div>

</div>

</div>

</template>