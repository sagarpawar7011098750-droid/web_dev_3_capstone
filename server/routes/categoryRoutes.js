import express from "express";
import { getCategories, createCategory, deleteCategory } from "../controllers/categoryController.js";
import { protect, requireAdmin } from "../middleware/authMiddleware.js";
const router = express.Router();
router.get("/", getCategories);
router.post("/", protect, requireAdmin, createCategory);
router.delete("/:id", protect, requireAdmin, deleteCategory);
export default router;
