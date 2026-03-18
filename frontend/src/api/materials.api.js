import http from './http'
import { invokeBridge, isBridgeAvailable } from './client'

export async function getMaterials() {
  if (isBridgeAvailable()) {
    return invokeBridge((bridge) => bridge.materials.list())
  }

  const { data } = await http.get('/materials')
  return data.data ?? data
}

export async function createMaterial(payload) {
  if (isBridgeAvailable()) {
    return invokeBridge((bridge) => bridge.materials.create(payload))
  }

  const { data } = await http.post('/materials', payload)
  return data.data ?? data
}

export async function updateMaterial(id, payload) {
  if (isBridgeAvailable()) {
    return invokeBridge((bridge) => bridge.materials.update(id, payload))
  }

  const { data } = await http.put(`/materials/${id}`, payload)
  return data.data ?? data
}

export async function deleteMaterial(id) {
  if (isBridgeAvailable()) {
    return invokeBridge((bridge) => bridge.materials.delete(id))
  }

  await http.delete(`/materials/${id}`)
}
