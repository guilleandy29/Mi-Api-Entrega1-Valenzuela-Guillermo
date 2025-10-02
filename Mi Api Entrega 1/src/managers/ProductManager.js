const fs = require("fs").promises;
const path = require("path");

class ProductManager {
  constructor(filename = "products.json") {
    this.filePath = path.join(__dirname, "..", "..", "data", filename);
  }

  async _readFile() {
    try {
      const data = await fs.readFile(this.filePath, "utf-8");
      return JSON.parse(data || "[]");
    } catch (err) {
      if (err.code === "ENOENT") {
        await fs.writeFile(this.filePath, "[]");
        return [];
      }
      throw err;
    }
  }

  async _writeFile(data) {
    await fs.writeFile(this.filePath, JSON.stringify(data, null, 2));
  }

  _generateId(items) {
    return `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  }

  validateProductPayload(payload) {
    const required = ["title", "description", "code", "price", "status", "stock", "category", "thumbnails"];
    const missing = required.filter(r => !(r in payload));
    if (missing.length) return { ok: false, missing };
    return { ok: true };
  }

  async getAll() {
    return await this._readFile();
  }

  async getById(pid) {
    const items = await this._readFile();
    return items.find(i => String(i.id) === String(pid)) || null;
  }

  async addProduct(payload) {
    const items = await this._readFile();
    const validation = this.validateProductPayload(payload);
    if (!validation.ok) throw new Error(`Faltan campos: ${validation.missing.join(", ")}`);

    const id = this._generateId(items);
    const newProduct = { id, ...payload };
    items.push(newProduct);
    await this._writeFile(items);
    return newProduct;
  }

  async updateProduct(pid, updates) {
    const items = await this._readFile();
    const idx = items.findIndex(i => String(i.id) === String(pid));
    if (idx === -1) return null;
    if ("id" in updates) delete updates.id;
    items[idx] = { ...items[idx], ...updates };
    await this._writeFile(items);
    return items[idx];
  }

  async deleteProduct(pid) {
    const items = await this._readFile();
    const newItems = items.filter(i => String(i.id) !== String(pid));
    if (newItems.length === items.length) return false;
    await this._writeFile(newItems);
    return true;
  }
}

module.exports = ProductManager;
