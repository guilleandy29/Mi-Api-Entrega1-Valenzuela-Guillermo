const fs = require("fs").promises;
const path = require("path");

class CartManager {
  constructor(filename = "carts.json") {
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

  async createCart() {
    const carts = await this._readFile();
    const id = this._generateId(carts);
    const newCart = { id, products: [] };
    carts.push(newCart);
    await this._writeFile(carts);
    return newCart;
  }

  async getCartById(cid) {
    const carts = await this._readFile();
    return carts.find(c => String(c.id) === String(cid)) || null;
  }

  async addProductToCart(cid, pid) {
    const carts = await this._readFile();
    const cartIndex = carts.findIndex(c => String(c.id) === String(cid));
    if (cartIndex === -1) return null;
    const cart = carts[cartIndex];
    const prodIndex = cart.products.findIndex(p => String(p.product) === String(pid));
    if (prodIndex === -1) {
      cart.products.push({ product: pid, quantity: 1 });
    } else {
      cart.products[prodIndex].quantity += 1;
    }
    carts[cartIndex] = cart;
    await this._writeFile(carts);
    return cart;
  }
}

module.exports = CartManager;
