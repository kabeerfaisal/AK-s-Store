import React, { useState } from 'react'
import { useCategories } from '../hooks/CategoriesHook';
import {
  FolderPlus,
  Edit3,
  Trash2,
  Image as ImageIcon,
  CheckCircle2,
  XCircle,
  Search,
  X,
} from 'lucide-react';


const INITIAL_FORM = { name: '', description: '', isActive: true, image: null };

function AdminCategories() {

    const {
    categories,
    loading,
    submitting,
    addCategory,
    editCategory,
    removeCategory,
  } = useCategories();

  const [form, setForm] = useState(INITIAL_FORM);
  const [previewUrl, setPreviewUrl] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const resetForm = () => {
    if (previewUrl.startsWith('blob:')) URL.revokeObjectURL(previewUrl);
    setForm(INITIAL_FORM);
    setPreviewUrl('');
    setEditingId(null);
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (previewUrl.startsWith('blob:')) URL.revokeObjectURL(previewUrl);
    setForm((prev) => ({ ...prev, image: file }));
    setPreviewUrl(URL.createObjectURL(file));
  };

  const startEdit = (category) => {
    setEditingId(category._id);
    setForm({
      name: category.name,
      description: category.description || '',
      isActive: category.isActive ?? true,
      image: null,
    });
    setPreviewUrl(category.image?.url || '');
    setFeedback({ type: '', text: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;

    const formData = new FormData();
    formData.append('name', form.name.trim());
    formData.append('description', form.description.trim());
    formData.append('isActive', form.isActive);
    if (form.image) formData.append('image', form.image);

    const result = editingId
      ? await editCategory(editingId, formData)
      : await addCategory(formData);

    setFeedback({
      type: result.success ? 'success' : 'error',
      text: result.message,
    });

    if (result.success) resetForm();
  };

  const handleToggleActive = async (category) => {
    const formData = new FormData();
    formData.append('isActive', !category.isActive);
    const result = await editCategory(category._id, formData);
    if (!result.success) {
      setFeedback({ type: 'error', text: result.message });
    }
  };

  const handleDelete = async (category) => {
    if (!window.confirm(`Delete category "${category.name}"?`)) return;
    const result = await removeCategory(category._id);
    setFeedback({
      type: result.success ? 'success' : 'error',
      text: result.message,
    });
  };

  const filteredCategories = categories.filter((cat) =>
    cat.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Manage Categories</h1>
        <p className="text-sm text-gray-500 mt-1">
          Categories added here automatically appear in Product Forms and Storefront Shop Filters.
        </p>
      </div>

      {/* Feedback Banner */}
      {feedback.text && (
        <div
          className={`flex items-center justify-between px-4 py-3 rounded-xl border text-sm ${
            feedback.type === 'success'
              ? 'bg-green-50 border-green-200 text-green-700'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          <span>{feedback.text}</span>
          <button onClick={() => setFeedback({ type: '', text: '' })}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Create / Edit Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-white p-6 rounded-xl border border-[#E8DFD1] shadow-sm space-y-4 h-fit"
        >
          <div className="flex items-center justify-between border-b border-[#E8DFD1] pb-3">
            <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <FolderPlus className="h-5 w-5 text-[#8C1515]" />
              <span>{editingId ? 'Edit Category' : 'Add New Category'}</span>
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs text-gray-500 hover:text-[#8C1515]"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Category Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g., Leather Jackets"
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              className="w-full px-3.5 py-2 text-sm border border-[#E8DFD1] rounded-lg focus:outline-none focus:border-[#8C1515]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Short Description
            </label>
            <textarea
              rows={2}
              placeholder="Optional tagline for storefront..."
              value={form.description}
              onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
              className="w-full px-3.5 py-2 text-sm border border-[#E8DFD1] rounded-lg focus:outline-none focus:border-[#8C1515]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Cover Image (Optional)
            </label>
            <label className="flex items-center justify-center gap-2 p-3 border border-dashed border-[#E8DFD1] rounded-lg cursor-pointer hover:bg-[#FAF8F5] transition text-xs text-gray-600">
              <ImageIcon className="h-4 w-4 text-[#8C1515]" />
              <span>{form.image ? form.image.name : 'Choose category image'}</span>
              <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
            </label>
            {previewUrl && (
              <img
                src={previewUrl}
                alt="Preview"
                className="mt-2 h-20 w-full object-cover rounded-lg border border-[#E8DFD1]"
              />
            )}
          </div>

          <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm((prev) => ({ ...prev, isActive: e.target.checked }))}
              className="accent-[#8C1515] h-4 w-4"
            />
            <span>Visible on Storefront</span>
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 bg-[#8C1515] hover:bg-[#701010] text-white text-sm font-semibold rounded-lg transition disabled:opacity-50"
          >
            {submitting
              ? 'Saving...'
              : editingId
              ? 'Update Category'
              : 'Create Category'}
          </button>
        </form>

        {/* Right: Categories Table */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-[#E8DFD1] shadow-sm overflow-hidden">
          <div className="p-5 border-b border-[#E8DFD1] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-base font-bold text-gray-900">
              All Categories ({categories.length})
            </h2>
            <div className="relative w-full sm:w-60">
              <Search className="h-4 w-4 text-gray-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search categories..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-sm border border-[#E8DFD1] rounded-lg focus:outline-none focus:border-[#8C1515]"
              />
            </div>
          </div>

          {loading ? (
            <div className="p-8 text-center text-sm text-gray-400">Loading categories...</div>
          ) : filteredCategories.length === 0 ? (
            <div className="p-10 text-center text-sm text-gray-400">
              No categories found. Add your first category from the left panel.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm whitespace-nowrap">
                <thead className="bg-[#FAF8F5] text-gray-500 border-b border-[#E8DFD1]">
                  <tr>
                    <th className="px-5 py-3.5 font-medium">Category</th>
                    <th className="px-5 py-3.5 font-medium">Slug</th>
                    <th className="px-5 py-3.5 font-medium">Status</th>
                    <th className="px-5 py-3.5 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8DFD1]">
                  {filteredCategories.map((cat) => (
                    <tr key={cat._id} className="hover:bg-gray-50 transition">
                      <td className="px-5 py-3.5 flex items-center gap-3">
                        {cat.image?.url ? (
                          <img
                            src={cat.image.url}
                            alt={cat.name}
                            className="h-9 w-9 rounded-lg object-cover border border-[#E8DFD1]"
                          />
                        ) : (
                          <div className="h-9 w-9 rounded-lg bg-[#FAF8F5] border border-[#E8DFD1] flex items-center justify-center text-xs font-bold text-[#8C1515]">
                            {cat.name.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <p className="font-semibold text-gray-900">{cat.name}</p>
                          {cat.description && (
                            <p className="text-xs text-gray-400 truncate max-w-[200px]">
                              {cat.description}
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-gray-500">/{cat.slug}</td>
                      <td className="px-5 py-3.5">
                        <button
                          type="button"
                          onClick={() => handleToggleActive(cat)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${
                            cat.isActive
                              ? 'bg-green-50 text-green-700 border-green-200'
                              : 'bg-gray-100 text-gray-600 border-gray-200'
                          }`}
                        >
                          {cat.isActive ? (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5" /> Active
                            </>
                          ) : (
                            <>
                              <XCircle className="h-3.5 w-3.5" /> Hidden
                            </>
                          )}
                        </button>
                      </td>
                      <td className="px-5 py-3.5 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => startEdit(cat)}
                          title="Edit"
                          className="p-1.5 text-gray-500 hover:text-[#8C1515] rounded-lg hover:bg-[#FAF8F5] transition"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(cat)}
                          title="Delete"
                          className="p-1.5 text-gray-500 hover:text-red-600 rounded-lg hover:bg-red-50 transition"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminCategories