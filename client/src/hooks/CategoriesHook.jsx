import { useCallback, useEffect, useState } from "react";
import { createCategory, deleteCategory, getCategories, updateCategory } from "../services/Admin_Services/AdminCategoryServices";


export const useCategories = ({ activeOnly = false } = {}) => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const fetchCategories = useCallback(async () => {
        try {
            setLoading(true);
            setError('');
            const res = await getCategories({ activeOnly });

            if (res.success) {
                setCategories(res.categories ?? []);
            }

        } catch (error) {

            setError(error.response?.data?.message || 'Unable to load categories.');

        } finally {

            setLoading(false);

        }
    }, [activeOnly]);

    useEffect(() => {
        fetchCategories();
    }, [fetchCategories]);

    const addCategory = async (payload) => {
        setSubmitting(true);
        try {
            const res = await createCategory(payload);
            if (res.success && res.category) {
                setCategories((prev) =>
                    [...prev, res.category].sort((a, b) => a.name.localeCompare(b.name))
                );
            }
            return { success: true, message: res.message };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Failed to create category.',
            };
        } finally {
            setSubmitting(false);
        }
    }

    const editCategory = async (id, payload) => {
        setSubmitting(true);
        try {
            const res = await updateCategory(id, payload);
            if (res.success && res.category) {
                setCategories((prev) =>
                    prev
                        .map((cat) => (cat._id === id ? res.category : cat))
                        .sort((a, b) => a.name.localeCompare(b.name))
                );
            }
            return { success: true, message: res.message };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Failed to update category.',
            };
        } finally {
            setSubmitting(false);
        }

    }

    const removeCategory = async (id) => {
        try {
            const res = await deleteCategory(id);
            if (res.success) {
                setCategories((prev) => prev.filter((cat) => cat._id !== id));
            }
            return { success: true, message: res.message };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Failed to delete category.',
            };
        }
    }

    return {
    categories,
    loading,
    submitting,
    error,
    refetch: fetchCategories,
    addCategory,
    editCategory,
    removeCategory,
  };
}