import express from "express"
import Product from "../models/Product.js"
import { protect, adminOnly } from "../middleware/authMiddleware.js"
import upload from "../middleware/upload.js";

const router = express.Router()

// Get all products - public
router.get("/", async (req, res) => {
  try {
    const products = await Product.find()
    res.status(200).json(products)
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message })
  }
})

// Get single product - public
router.get("/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
    if (!product) {
      return res.status(404).json({ message: "Product not found" })
    }
    res.status(200).json(product)
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message })
  }
})

// Add product - admin only
router.post("/", protect, adminOnly, upload.single("image"), async (req, res) => {
  try {
    const imageUrl = req.file.path; // Cloudinary URL
    const { name, description, price, category, stock } = req.body

    const product = new Product({
      name,
      description,
      price,
      category,
      stock,
      image: imageUrl
    })

    await product.save()
    res.status(201).json(product)
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message })
  }
})

// Update product - admin only
router.put("/:id", protect, adminOnly, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
    if (!product) {
      return res.status(404).json({ message: "Product not found" })
    }

    const { name, description, price, category, stock } = req.body
    if (name !== undefined) product.name = name
    if (description !== undefined) product.description = description
    if (price !== undefined) product.price = price
    if (category !== undefined) product.category = category
    if (stock !== undefined) product.stock = stock

    await product.save()
    res.status(200).json(product)
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message })
  }
})

// Delete product - admin only
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id)
    if (!product) {
      return res.status(404).json({ message: "Product not found" })
    }
    res.status(200).json({ message: "Product deleted" })
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message })
  }
})

export default router;