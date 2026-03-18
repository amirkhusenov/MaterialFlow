import http from './http'
import { invokeBridge, isBridgeAvailable } from './client'

export async function getProducts() {
  if (isBridgeAvailable()) {
    return invokeBridge((bridge) => bridge.products.list())
  }

  const { data } = await http.get('/products')
  return data.data ?? data
}

export async function getProductRecipe(id) {
  if (isBridgeAvailable()) {
    return invokeBridge((bridge) => bridge.products.getRecipe(id))
  }

  const { data } = await http.get(`/products/${id}/recipe`)
  return data.data ?? data
}

export async function storeProduct(payload) {
  if (isBridgeAvailable()) {
    return invokeBridge((bridge) => bridge.products.create(payload))
  }

  const { data } = await http.post('/products', payload)
  return data.data ?? data
}

export async function updateProduct(id, payload) {
  if (isBridgeAvailable()) {
    return invokeBridge((bridge) => bridge.products.update(id, payload))
  }

  const { data } = await http.put(`/products/${id}`, payload)
  return data.data ?? data
}

export async function deleteProduct(id) {
  if (isBridgeAvailable()) {
    return invokeBridge((bridge) => bridge.products.delete(id))
  }

  await http.delete(`/products/${id}`)
}
