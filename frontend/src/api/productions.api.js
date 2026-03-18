import http from './http'
import { invokeBridge, isBridgeAvailable } from './client'

export async function calculateProduction(productId, quantity) {
  if (isBridgeAvailable()) {
    return invokeBridge((bridge) =>
      bridge.productions.calculate({
        product_id: productId,
        quantity,
      }),
    )
  }

  const { data } = await http.post('/production/calculate', {
    product_id: productId,
    quantity,
  })

  return data.data ?? data
}

export async function produce(productId, quantity) {
  if (isBridgeAvailable()) {
    return invokeBridge((bridge) =>
      bridge.productions.create({
        product_id: productId,
        quantity,
      }),
    )
  }

  const { data } = await http.post('/productions', {
    product_id: productId,
    quantity,
  })

  return data.data ?? data
}

export async function getProductionHistory(page = 1) {
  if (isBridgeAvailable()) {
    return invokeBridge((bridge) => bridge.productions.history(page))
  }

  const { data } = await http.get('/productions/history', {
    params: { page },
  })

  return data
}
