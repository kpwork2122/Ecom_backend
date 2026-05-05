import express from "express"
import Order from "../models/Order.js"
import Cart from "../models/Cart.js"
import Product from "../models/Product.js"
import { protect, adminOnly } from "../middleware/authMiddleware.js"

const router = express.Router()

// Place order
router.post("/", protect, async (req, res) => {
  try {
    const { shippingAddress } = req.body

    const cart = await Cart.findOne({ user: req.user.id })
      .populate("items.product")

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: "Cart is empty" })
    }

    let totalAmount = 0
    const orderItems = []

    for (const item of cart.items) {
      const product = item.product

      if (product.stock < item.quantity) {
        return res.status(400).json({ 
          message: `Not enough stock for ${product.name}` 
        })
      }

      totalAmount += product.price * item.quantity

      orderItems.push({
        product: product._id,
        quantity: item.quantity,
        price: product.price
      })

      // Reduce stock
      product.stock -= item.quantity
      await product.save()
    }

    const order = new Order({
      user: req.user.id,
      items: orderItems,
      totalAmount,
      shippingAddress
    })

    await order.save()

    // Clear cart after order
    cart.items = []
    await cart.save()

    res.status(201).json(order)
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message })
  }
})

// Get my orders
router.get("/myorders", protect, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id })
      .populate("items.product")
    res.status(200).json(orders)
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message })
  }
})

// Get all orders - admin only
router.get("/", protect, adminOnly, async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "username email")
      .populate("items.product")
    res.status(200).json(orders)
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message })
  }
})

// Update order status - admin only
router.put("/:id", protect, adminOnly, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
    if (!order) {
      return res.status(404).json({ message: "Order not found" })
    }

    order.status = req.body.status
    await order.save()

    res.status(200).json(order)
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message })
  }
})

export default router