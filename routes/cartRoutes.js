import express from "express"
import Cart from "../models/Cart.js"
import Product from "../models/Product.js"
import { protect } from "../middleware/authMiddleware.js"

const router = express.Router()

// Get cart
router.get("/", protect, async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user.id })
      .populate("items.product")
    
    if (!cart) {
      return res.status(200).json({ items: [], total: 0 })
    }

    const validItems = cart.items.filter(item => item.product);

    const total = validItems.reduce((sum, item) => {
      return sum + item.product.price * item.quantity;
    }, 0);

    // const total = cart.items.reduce((sum, item) => {
    //   return sum + item.product.price * item.quantity
    // }, 0)

    res.status(200).json({ items: cart.items, total })
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message })
  }
})

// Add to cart
router.post("/", protect, async (req, res) => {
  try {
    const { productId, quantity } = req.body

    const product = await Product.findById(productId)
    if (!product) {
      return res.status(404).json({ message: "Product not found" })
    }

    if (product.stock < quantity) {
      return res.status(400).json({ message: "Not enough stock" })
    }

    let cart = await Cart.findOne({ user: req.user.id })

    if (!cart) {
      cart = new Cart({ user: req.user.id, items: [] })
    }

    const existingItem = cart.items.find(
      item => item.product.toString() === productId
    )

    if (existingItem) {
      existingItem.quantity += quantity
    } else {
      cart.items.push({ product: productId, quantity })
    }

    await cart.save()
    res.status(200).json(cart)
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message })
  }
})

// Remove item from cart
router.delete("/:productId", protect, async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user.id })
    if (!cart) {
      return res.status(404).json({ message: "Cart not found" })
    }

    cart.items = cart.items.filter(
      item => item.product.toString() !== req.params.productId
    )

    await cart.save()
    res.status(200).json(cart)
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message })
  }
})

export default router