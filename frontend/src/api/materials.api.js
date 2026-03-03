import http from './http'

// список материалов
export async function getMaterials() {
  const { data } = await http.get('/materials')
  return data.data ?? data
}

export async function createMaterial(payload) {
  const { data } = await http.post('/materials', payload)
  return data.data ?? data
}

export async function updateMaterial(id, payload) {
  const { data } = await http.put(`/materials/${id}`, payload)
  return data.data ?? data
}

export async function deleteMaterial(id) {
  await http.delete(`/materials/${id}`)
}