const fs = require('node:fs');
const path = require('node:path');

const DATA_FILE_NAME = 'materialflow-data.json';

function nowIso() {
  return new Date().toISOString();
}

function round3(value) {
  return Math.round((Number(value) + Number.EPSILON) * 1000) / 1000;
}

function toNumber(value, field, minValue = 0) {
  const parsed = Number(value);

  if (!Number.isFinite(parsed)) {
    throw new Error(`Поле "${field}" должно быть числом.`);
  }

  if (parsed < minValue) {
    throw new Error(`Поле "${field}" должно быть не меньше ${minValue}.`);
  }

  return round3(parsed);
}

function toNonEmptyString(value, field, maxLength = 255) {
  const parsed = String(value ?? '').trim();

  if (!parsed) {
    throw new Error(`Поле "${field}" обязательно.`);
  }

  if (parsed.length > maxLength) {
    throw new Error(`Поле "${field}" не должно быть длиннее ${maxLength} символов.`);
  }

  return parsed;
}

function deepClone(value) {
  return JSON.parse(JSON.stringify(value));
}

function sortByName(items) {
  return [...items].sort((a, b) =>
    String(a.name ?? '').localeCompare(String(b.name ?? ''), 'ru', {
      sensitivity: 'base',
    }),
  );
}

function makeDefaultState() {
  return {
    counters: {
      material: 1,
      product: 1,
      productMaterial: 1,
      production: 1,
      productionMaterial: 1,
    },
    materials: [],
    products: [],
    productMaterials: [],
    productions: [],
    productionMaterials: [],
  };
}

function normalizeState(raw) {
  if (!raw || typeof raw !== 'object') {
    return makeDefaultState();
  }

  const defaults = makeDefaultState();

  return {
    counters: {
      ...defaults.counters,
      ...(raw.counters ?? {}),
    },
    materials: Array.isArray(raw.materials) ? raw.materials : [],
    products: Array.isArray(raw.products) ? raw.products : [],
    productMaterials: Array.isArray(raw.productMaterials) ? raw.productMaterials : [],
    productions: Array.isArray(raw.productions) ? raw.productions : [],
    productionMaterials: Array.isArray(raw.productionMaterials)
      ? raw.productionMaterials
      : [],
  };
}

class DataStore {
  constructor(app) {
    this.filePath = path.join(app.getPath('userData'), DATA_FILE_NAME);
    this.state = this.#loadFromDisk();
  }

  #loadFromDisk() {
    try {
      if (!fs.existsSync(this.filePath)) {
        const state = makeDefaultState();
        this.#saveToDisk(state);
        return state;
      }

      const raw = fs.readFileSync(this.filePath, 'utf8');
      const parsed = raw ? JSON.parse(raw) : {};
      const normalized = normalizeState(parsed);

      this.#saveToDisk(normalized);
      return normalized;
    } catch (error) {
      const fallback = makeDefaultState();
      this.#saveToDisk(fallback);
      return fallback;
    }
  }

  #saveToDisk(state = this.state) {
    const dirPath = path.dirname(this.filePath);
    const tempPath = `${this.filePath}.tmp`;

    fs.mkdirSync(dirPath, { recursive: true });
    fs.writeFileSync(tempPath, JSON.stringify(state, null, 2), 'utf8');
    fs.renameSync(tempPath, this.filePath);
  }

  #nextId(counterName) {
    const current = Number(this.state.counters[counterName] ?? 1);
    this.state.counters[counterName] = current + 1;
    return current;
  }

  #findMaterialById(id) {
    return this.state.materials.find((item) => Number(item.id) === Number(id)) ?? null;
  }

  #findProductById(id) {
    return this.state.products.find((item) => Number(item.id) === Number(id)) ?? null;
  }

  #getRecipeRows(productId) {
    return this.state.productMaterials.filter(
      (item) => Number(item.product_id) === Number(productId),
    );
  }

  #buildProduct(product) {
    const recipeRows = this.#getRecipeRows(product.id);

    const materials = recipeRows
      .map((row) => {
        const material = this.#findMaterialById(row.material_id);

        if (!material) {
          return null;
        }

        return {
          ...deepClone(material),
          quantity_per_unit: Number(row.quantity_per_unit),
          pivot: {
            quantity_per_unit: Number(row.quantity_per_unit),
          },
        };
      })
      .filter(Boolean);

    return {
      ...deepClone(product),
      materials,
    };
  }

  #buildProductionHistoryRow(production) {
    const product = this.#findProductById(production.product_id);

    const materials = this.state.productionMaterials
      .filter((item) => Number(item.production_id) === Number(production.id))
      .map((item) => {
        const material = this.#findMaterialById(item.material_id);

        if (!material) {
          return null;
        }

        return {
          material: material.name,
          used_quantity: Number(item.quantity_used),
          unit: material.unit,
        };
      })
      .filter(Boolean);

    return {
      id: production.id,
      product: product?.name ?? '[удален]',
      quantity: Number(production.quantity),
      created_at: production.created_at,
      materials,
    };
  }

  #validateRecipeRows(rows) {
    if (!Array.isArray(rows) || !rows.length) {
      throw new Error('Добавьте минимум один материал в рецепт.');
    }

    const deduplicatedByMaterialId = new Map();

    for (const row of rows) {
      const materialId = Number(row?.material_id);
      const quantityPerUnit = toNumber(row?.quantity_per_unit, 'quantity_per_unit', 0.001);

      if (!Number.isInteger(materialId) || materialId <= 0) {
        throw new Error('Укажите корректный material_id в рецепте.');
      }

      const material = this.#findMaterialById(materialId);

      if (!material) {
        throw new Error(`Материал с id=${materialId} не найден.`);
      }

      deduplicatedByMaterialId.set(materialId, {
        material_id: materialId,
        quantity_per_unit: quantityPerUnit,
      });
    }

    return [...deduplicatedByMaterialId.values()];
  }

  #replaceRecipe(productId, rows) {
    this.state.productMaterials = this.state.productMaterials.filter(
      (item) => Number(item.product_id) !== Number(productId),
    );

    const timestamp = nowIso();

    for (const row of rows) {
      this.state.productMaterials.push({
        id: this.#nextId('productMaterial'),
        product_id: Number(productId),
        material_id: Number(row.material_id),
        quantity_per_unit: Number(row.quantity_per_unit),
        created_at: timestamp,
        updated_at: timestamp,
      });
    }
  }

  getMaterials() {
    return deepClone(sortByName(this.state.materials));
  }

  createMaterial(payload) {
    const timestamp = nowIso();
    const material = {
      id: this.#nextId('material'),
      name: toNonEmptyString(payload?.name, 'name'),
      unit: toNonEmptyString(payload?.unit, 'unit', 50),
      quantity: toNumber(payload?.quantity, 'quantity', 0),
      min_quantity: toNumber(payload?.min_quantity, 'min_quantity', 0),
      created_at: timestamp,
      updated_at: timestamp,
    };

    this.state.materials.push(material);
    this.#saveToDisk();

    return deepClone(material);
  }

  updateMaterial(id, payload) {
    const material = this.#findMaterialById(id);

    if (!material) {
      throw new Error('Материал не найден.');
    }

    material.name = toNonEmptyString(payload?.name, 'name');
    material.unit = toNonEmptyString(payload?.unit, 'unit', 50);
    material.quantity = toNumber(payload?.quantity, 'quantity', 0);
    material.min_quantity = toNumber(payload?.min_quantity, 'min_quantity', 0);
    material.updated_at = nowIso();

    this.#saveToDisk();
    return deepClone(material);
  }

  deleteMaterial(id) {
    const numericId = Number(id);
    const exists = this.#findMaterialById(numericId);

    if (!exists) {
      throw new Error('Материал не найден.');
    }

    this.state.materials = this.state.materials.filter(
      (item) => Number(item.id) !== numericId,
    );

    this.state.productMaterials = this.state.productMaterials.filter(
      (item) => Number(item.material_id) !== numericId,
    );

    this.state.productionMaterials = this.state.productionMaterials.filter(
      (item) => Number(item.material_id) !== numericId,
    );

    this.#saveToDisk();
    return { success: true };
  }

  getProducts() {
    const sorted = sortByName(this.state.products);
    return deepClone(sorted.map((product) => this.#buildProduct(product)));
  }

  getProductRecipe(id) {
    const product = this.#findProductById(id);

    if (!product) {
      throw new Error('Изделие не найдено.');
    }

    return deepClone(this.#buildProduct(product));
  }

  createProduct(payload) {
    const timestamp = nowIso();
    const validatedRows = this.#validateRecipeRows(payload?.materials);

    const product = {
      id: this.#nextId('product'),
      name: toNonEmptyString(payload?.name, 'name'),
      quantity: 0,
      min_quantity: 0,
      created_at: timestamp,
      updated_at: timestamp,
    };

    this.state.products.push(product);
    this.#replaceRecipe(product.id, validatedRows);
    this.#saveToDisk();

    return this.getProductRecipe(product.id);
  }

  updateProduct(id, payload) {
    const product = this.#findProductById(id);

    if (!product) {
      throw new Error('Изделие не найдено.');
    }

    const validatedRows = this.#validateRecipeRows(payload?.materials);

    product.name = toNonEmptyString(payload?.name, 'name');
    product.updated_at = nowIso();

    this.#replaceRecipe(product.id, validatedRows);
    this.#saveToDisk();

    return this.getProductRecipe(product.id);
  }

  deleteProduct(id) {
    const numericId = Number(id);
    const exists = this.#findProductById(numericId);

    if (!exists) {
      throw new Error('Изделие не найдено.');
    }

    const productionIds = this.state.productions
      .filter((item) => Number(item.product_id) === numericId)
      .map((item) => Number(item.id));

    const productionIdSet = new Set(productionIds);

    this.state.products = this.state.products.filter((item) => Number(item.id) !== numericId);
    this.state.productMaterials = this.state.productMaterials.filter(
      (item) => Number(item.product_id) !== numericId,
    );

    this.state.productions = this.state.productions.filter(
      (item) => Number(item.product_id) !== numericId,
    );

    this.state.productionMaterials = this.state.productionMaterials.filter(
      (item) => !productionIdSet.has(Number(item.production_id)),
    );

    this.#saveToDisk();
    return { success: true };
  }

  calculateProduction(payload) {
    const productId = Number(payload?.product_id);
    const quantity = toNumber(payload?.quantity, 'quantity', 0.001);

    const product = this.#findProductById(productId);

    if (!product) {
      throw new Error('Изделие не найдено.');
    }

    const recipeRows = this.#getRecipeRows(product.id);

    if (!recipeRows.length) {
      throw new Error('У изделия нет рецепта.');
    }

    const materials = recipeRows.map((row) => {
      const material = this.#findMaterialById(row.material_id);

      if (!material) {
        throw new Error(`Материал с id=${row.material_id} не найден.`);
      }

      const neededQuantity = round3(Number(row.quantity_per_unit) * quantity);
      const availableQuantity = round3(material.quantity);

      return {
        material_id: material.id,
        material_name: material.name,
        unit: material.unit,
        needed_quantity: neededQuantity,
        available_quantity: availableQuantity,
        is_enough: availableQuantity >= neededQuantity,
      };
    });

    const canProduce = materials.every((item) => item.is_enough);

    return {
      materials,
      can_produce: canProduce,
    };
  }

  produce(payload) {
    const productId = Number(payload?.product_id);
    const quantity = toNumber(payload?.quantity, 'quantity', 0.001);
    const product = this.#findProductById(productId);

    if (!product) {
      throw new Error('Изделие не найдено.');
    }

    const recipeRows = this.#getRecipeRows(product.id);

    if (!recipeRows.length) {
      throw new Error('У изделия нет рецепта.');
    }

    const consumption = recipeRows.map((row) => {
      const material = this.#findMaterialById(row.material_id);

      if (!material) {
        throw new Error(`Материал с id=${row.material_id} не найден.`);
      }

      const required = round3(Number(row.quantity_per_unit) * quantity);

      return {
        material,
        required,
      };
    });

    const missing = consumption.find(
      (item) => round3(item.material.quantity) < round3(item.required),
    );

    if (missing) {
      throw new Error(`Недостаточно материала: ${missing.material.name}`);
    }

    const notifications = [];
    const timestamp = nowIso();

    for (const item of consumption) {
      const updatedQuantity = round3(item.material.quantity - item.required);
      item.material.quantity = updatedQuantity < 0 ? 0 : updatedQuantity;
      item.material.updated_at = timestamp;

      if (item.material.quantity === 0) {
        notifications.push({
          type: 'critical',
          message: `Материал ${item.material.name} закончился`,
        });
      } else if (item.material.quantity <= item.material.min_quantity) {
        notifications.push({
          type: 'warning',
          message: `Материал ${item.material.name} достиг минимального уровня`,
        });
      }
    }

    product.quantity = round3(Number(product.quantity) + quantity);
    product.updated_at = timestamp;

    const production = {
      id: this.#nextId('production'),
      product_id: product.id,
      quantity,
      created_at: timestamp,
    };

    this.state.productions.push(production);

    for (const item of consumption) {
      this.state.productionMaterials.push({
        id: this.#nextId('productionMaterial'),
        production_id: production.id,
        material_id: item.material.id,
        quantity_used: item.required,
      });
    }

    notifications.push({
      type: 'success',
      message: 'Производство выполнено успешно',
    });

    this.#saveToDisk();

    return {
      production: this.#buildProductionHistoryRow(production),
      notifications,
    };
  }

  getProductionHistory() {
    const rows = [...this.state.productions]
      .sort((a, b) => {
        const aTime = Date.parse(a.created_at ?? 0);
        const bTime = Date.parse(b.created_at ?? 0);

        if (aTime === bTime) {
          return Number(b.id) - Number(a.id);
        }

        return bTime - aTime;
      })
      .map((item) => this.#buildProductionHistoryRow(item));

    return deepClone(rows);
  }
}

function createDataStore(app) {
  return new DataStore(app);
}

module.exports = {
  createDataStore,
};
