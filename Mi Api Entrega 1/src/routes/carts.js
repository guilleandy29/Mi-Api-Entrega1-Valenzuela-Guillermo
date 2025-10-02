const express = require("express");
const CartManager = require("../managers/CartManager");

const router = express.Router();
const cm = new CartManager();

router.post("/", async (req, res, next) => {
  try {
    const cart = await cm.createCart();
    res.status(201).json(cart);
  } catch (err) {
    next(err);
  }
});

router.get("/:cid", async (req, res, next) => {
  try {
    const cid = req.params.cid;
    const cart = await cm.getCartById(cid);
    if (!cart) return res.status(404).json({ error: "Carrito no encontrado" });
    res.json(cart.products);
  } catch (err) {
    next(err);
  }
});

router.post("/:cid/product/:pid", async (req, res, next) => {
  try {
    const { cid, pid } = req.params;
    const cart = await cm.addProductToCart(cid, pid);
    if (!cart) return res.status(404).json({ error: "Carrito no encontrado" });
    res.json(cart);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
