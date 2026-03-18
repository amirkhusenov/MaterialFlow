const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('materialFlowApi', {
  materials: {
    list: () => ipcRenderer.invoke('materials:list'),
    create: (payload) => ipcRenderer.invoke('materials:create', payload),
    update: (id, payload) => ipcRenderer.invoke('materials:update', id, payload),
    delete: (id) => ipcRenderer.invoke('materials:delete', id),
  },
  products: {
    list: () => ipcRenderer.invoke('products:list'),
    getRecipe: (id) => ipcRenderer.invoke('products:recipe', id),
    create: (payload) => ipcRenderer.invoke('products:create', payload),
    update: (id, payload) => ipcRenderer.invoke('products:update', id, payload),
    delete: (id) => ipcRenderer.invoke('products:delete', id),
  },
  productions: {
    calculate: (payload) => ipcRenderer.invoke('production:calculate', payload),
    create: (payload) => ipcRenderer.invoke('productions:create', payload),
    history: () => ipcRenderer.invoke('productions:history'),
  },
});
