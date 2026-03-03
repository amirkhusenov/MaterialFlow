<script setup>
import { reactive, watch } from 'vue'

const props = defineProps({
  modelValue: {
    type: Object,
    default: () => ({
      name: '',
      quantity: 0,
      min_quantity: 0,
      unit_id: null,
    }),
  },
})

const emit = defineEmits(['submit'])

const form = reactive({ ...props.modelValue })

watch(
  () => props.modelValue,
  value => Object.assign(form, value)
)

function submit() {
  emit('submit', { ...form })
}
</script>

<template>
  <form @submit.prevent="submit">
    <div>
      <label>Название</label><br />
      <input v-model="form.name" required />
    </div>

    <div>
      <label>Количество</label><br />
      <input type="number" v-model.number="form.quantity" min="0" />
    </div>

    <div>
      <label>Минимум</label><br />
      <input type="number" v-model.number="form.min_quantity" min="0" />
    </div>

    <div>
      <label>Единица (ID)</label><br />
      <input type="number" v-model.number="form.unit_id" required />
    </div>

    <button type="submit">Сохранить</button>
  </form>
</template>
