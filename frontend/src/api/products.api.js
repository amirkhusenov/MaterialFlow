import http from './http'

export async function getProducts() {
  const { data } = await http.get('/products')
  return data.data ?? data
}

export async function getProductRecipe(id) {
  const { data } = await http.get(`/products/${id}/recipe`)
  return data.data ?? data
}

export async function storeProduct(payload) {
  const { data } = await http.post('/products', payload)
  return data.data ?? data
}

export async function updateProduct(id, payload) {
  const { data } = await http.put(`/products/${id}`, payload)
  return data.data ?? data
}

export async function deleteProduct(id) {
  return http.delete(`/products/${id}`)
}
