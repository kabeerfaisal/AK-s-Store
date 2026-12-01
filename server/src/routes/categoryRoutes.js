import express from 'express';
import { createCategory, deleteCategory, getAllCategories, updateCategory } from '../controllers/categoryController.js';
import { AuthMiddleware, isAdmin } from '../middleware/authMiddleware.js';
import { uploadProductImages } from '../middleware/uploadMiddleware.js';

export const categoryRoutes = express.Router()

categoryRoutes.get('/', getAllCategories)
categoryRoutes.post('/', AuthMiddleware, isAdmin, uploadProductImages.single('image'), createCategory)
categoryRoutes.put('/:id', AuthMiddleware, isAdmin, uploadProductImages.single('image'), updateCategory);
categoryRoutes.delete('/:id', AuthMiddleware, isAdmin, deleteCategory);