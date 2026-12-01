import Category from "../models/CategoryModel.js";
import { v2 as cloudinary } from 'cloudinary';
import Product from "../models/ProductModels.js";

export const createCategory = async (req, res) => {
    try {
        const { name, description, isActive } = req.body;

        if (!name.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Category name is required.',
            });
        }

        const existingCategory = await Category.findOne({
            name: { $regex: new RegExp(`^${name.trim()}$`, 'i') }
        });

        if (existingCategory) {
            return res.status(400).json({
                success: false,
                message: 'Category name already exists.',
            });
        }

        let imageData = { url: '', public_id: '' };
        if (req.file) {
            const uploadResult = await cloudinary.uploader.upload(req.file.path, {
                folder: 'aks-store/categories'
            })

            imageData = {
                url: uploadResult.secure_url,
                public_id: uploadResult.public_id
            }
        }

        const newCategory = new Category({
            name: name.trim(),
            description: description?.trim() ?? '',
            isActive: isActive !== undefined ? Boolean(isActive) : true,
            image: imageData
        });

        await newCategory.save();

        res.status(201).json({
            success: true,
            message: 'Category created successfully.',
            category: newCategory,
        });
    } catch (error) {
        console.error('Create Category Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server Error: Unable to create category.',
            error: error.message,
        });
    }
}

export const getAllCategories = async (req, res) => {
    try {
        const filter = req.query.activeOnly === 'true' ? { isActive: true } : {};
        const categories = await Category.find(filter).sort({ name: 1 });

        res.status(200).json({
            success: true,
            categories,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server Error: Unable to fetch categories.',
            error: error.message,
        });
    }
};

export const updateCategory = async (req, res) => {
    try {
        const { name, description, isActive } = req.body;
        const category = await Category.findById(req.params.id);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Category not found.',
            });
        }

        if (name?.trim()) category.name = name.trim();

        if (description !== undefined) category.description = description.trim();
        if (isActive !== undefined) category.isActive = Boolean(isActive);

        if (req.file) {
            if (category.image?.public_id) {
                await cloudinary.uploader.destroy(category.image.public_id).catch(() => { });
            }

            const uploadResult = await cloudinary.uploader.upload(req.file.path, {
                folder: 'aks-store/categories'
            })

            category.image = {
                url: uploadResult.secure_url,
                public_id: uploadResult.public_id
            }
        }

        const updatedCategory = await category.save();

        res.status(200).json({
            success: true,
            message: 'Category updated successfully.',
            category: updatedCategory,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server Error: Unable to update category.',
            error: error.message,
        });
    }
}

export const deleteCategory = async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Category not found.',
            });
        }

        const linkedProducts = await Product.countDocuments({ category: category.name });

        if (linkedProducts > 0) {
            return res.status(400).json({
                success: false,
                message: `Cannot delete: ${linkedProducts} product(s) are currently assigned to '${category.name}'.`,
            });
        }

        if (category.image?.public_id) {
            await cloudinary.uploader.destroy(category.image.public_id).catch(() => { });
        }

        await category.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Category deleted successfully.',
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server Error: Unable to delete category.',
            error: error.message,
        });
    }
}