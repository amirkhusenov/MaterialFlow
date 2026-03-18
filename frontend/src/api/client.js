function toApiError(error) {
  const message = error?.message ?? 'Внутренняя ошибка приложения.'

  return {
    message,
    response: {
      data: {
        message,
      },
    },
  }
}

export function isBridgeAvailable() {
  return typeof window !== 'undefined' && Boolean(window.materialFlowApi)
}

function getBridge() {
  if (!isBridgeAvailable()) {
    throw new Error('Electron bridge недоступен.')
  }

  return window.materialFlowApi
}

export async function invokeBridge(callback) {
  try {
    const bridge = getBridge()
    return await callback(bridge)
  } catch (error) {
    throw toApiError(error)
  }
}
