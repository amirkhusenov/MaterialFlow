import http from './http'

export async function produce(productId, quantity) {
  const { data } = await http.post('/productions', {
    product_id: productId,
    quantity,
  })

  return data.data ?? data
}

export async function getProductionHistory(page = 1) {
  const { data } = await http.get('/productions/history', {
    params: { page },
  })

  return data
}
