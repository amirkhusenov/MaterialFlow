const path = require('node:path');
const { app, BrowserWindow, ipcMain } = require('electron');
const { createDataStore } = require('./dataStore.cjs');

let store = null;

app.setName('MaterialFlow');

function createMainWindow() {
  const window = new BrowserWindow({
    width: 1320,
    height: 860,
    minWidth: 1024,
    minHeight: 700,
    show: false,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  const devServerUrl = process.env.VITE_DEV_SERVER_URL;

  if (devServerUrl) {
    window.loadURL(devServerUrl);
  } else {
    window.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }

  window.once('ready-to-show', () => {
    window.show();
  });
}

function withErrorBoundary(handler) {
  return async (_event, ...args) => {
    try {
      return await handler(...args);
    } catch (error) {
      throw new Error(error?.message ?? 'Внутренняя ошибка приложения.');
    }
  };
}

function registerIpcHandlers() {
  ipcMain.handle(
    'materials:list',
    withErrorBoundary(() => store.getMaterials()),
  );
  ipcMain.handle(
    'materials:create',
    withErrorBoundary((payload) => store.createMaterial(payload)),
  );
  ipcMain.handle(
    'materials:update',
    withErrorBoundary((id, payload) => store.updateMaterial(id, payload)),
  );
  ipcMain.handle(
    'materials:delete',
    withErrorBoundary((id) => store.deleteMaterial(id)),
  );

  ipcMain.handle(
    'products:list',
    withErrorBoundary(() => store.getProducts()),
  );
  ipcMain.handle(
    'products:recipe',
    withErrorBoundary((id) => store.getProductRecipe(id)),
  );
  ipcMain.handle(
    'products:create',
    withErrorBoundary((payload) => store.createProduct(payload)),
  );
  ipcMain.handle(
    'products:update',
    withErrorBoundary((id, payload) => store.updateProduct(id, payload)),
  );
  ipcMain.handle(
    'products:delete',
    withErrorBoundary((id) => store.deleteProduct(id)),
  );

  ipcMain.handle(
    'production:calculate',
    withErrorBoundary((payload) => store.calculateProduction(payload)),
  );
  ipcMain.handle(
    'productions:create',
    withErrorBoundary((payload) => store.produce(payload)),
  );
  ipcMain.handle(
    'productions:history',
    withErrorBoundary(() => store.getProductionHistory()),
  );
}

app.whenReady().then(() => {
  store = createDataStore(app);
  registerIpcHandlers();
  createMainWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
