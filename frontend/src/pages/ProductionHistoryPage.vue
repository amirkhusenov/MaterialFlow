<script setup>
import { ref, onMounted } from 'vue'
import { getProductionHistory } from '../api/productions.api'

const history = ref([])
const meta = ref(null)
const page = ref(1)

function formatDate(date) {
  if (!date) return ''

  const d = new Date(date)

  const pad = (n) => String(n).padStart(2, '0')

  return `${pad(d.getDate())}.${pad(d.getMonth()+1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

async function loadHistory() {
  const data = await getProductionHistory(page.value)

  history.value = data.data ?? []
  meta.value = data.meta ?? null
}

function nextPage() {
  if (!meta.value) return
  if (page.value < meta.value.last_page) {
    page.value++
    loadHistory()
  }
}

function prevPage() {
  if (page.value > 1) {
    page.value--
    loadHistory()
  }
}

onMounted(loadHistory)
</script>

<template>
<div>

<h1>История производств</h1>

<table border="1" cellpadding="6">

<thead>
<tr>
<th>Изделие</th>
<th>Количество</th>
<th>Дата</th>
</tr>
</thead>

<tbody>

<tr
v-for="item in history"
:key="item.id"
>
<td>{{ item.product }}</td>
<td>{{ item.quantity }}</td>
<td>{{ formatDate(item.created_at) }}</td>
</tr>

</tbody>

</table>

<div style="margin-top:20px">

<button
@click="prevPage"
:disabled="page === 1"
>
Назад
</button>

<span v-if="meta">
Страница {{ page }} / {{ meta.last_page }}
</span>

<button
@click="nextPage"
:disabled="meta && page === meta.last_page"
>
Вперед
</button>

</div>

</div>
</template>