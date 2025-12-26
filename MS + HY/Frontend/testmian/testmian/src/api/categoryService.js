import api from './api';

// Category Service - Handles all category-related API calls

/**
 * Get all categories (Admin/SuperAdmin only)
 * @returns {Promise<Array>} Array of categories
 */
export const getCategories = async () => {
  try {
    // baseURL is already '/api', so don't include '/api' in the path
    const response = await api.get('/categories');
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch categories');
  }
};

/**
 * Get category by ID (Admin/SuperAdmin only)
 * @param {string} id - Category ID
 * @returns {Promise<Object>} Category object
 */
export const getCategoryById = async (id) => {
  try {
    const response = await api.get(`/categories/${id}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch category');
  }
};

/**
 * Create a new category (Admin/SuperAdmin only)
 * @param {Object} categoryData - Category data
 * @param {string} categoryData.name - Category name
 * @returns {Promise<Object>} Response containing category ID
 */
export const createCategory = async (categoryData) => {
  try {
    const response = await api.post('/categories', categoryData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Category creation failed');
  }
};

/**
 * Update a category (Admin/SuperAdmin only)
 * @param {string} id - Category ID
 * @param {Object} categoryData - Updated category data
 * @param {string} categoryData.name - Updated category name
 * @returns {Promise<Object>} Response containing category ID
 */
export const updateCategory = async (id, categoryData) => {
  try {
    const response = await api.put(`/categories/${id}`, categoryData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Category update failed');
  }
};

/**
 * Delete a category (Admin/SuperAdmin only)
 * @param {string} id - Category ID
 * @returns {Promise<string>} Success message
 */
export const deleteCategory = async (id) => {
  try {
    const response = await api.delete(`/categories/${id}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Category deletion failed');
  }
};

/**
 * Restore a deleted category (Admin/SuperAdmin only)
 * @param {string} id - Category ID
 * @returns {Promise<Object>} Response containing category ID
 */
export const restoreCategory = async (id) => {
  try {
    const response = await api.patch(`/categories/${id}/restore`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Category restoration failed');
  }
};

// Example usage:
// const res = await categoryService.getCategories();
// const res = await categoryService.createCategory({ name: 'JavaScript' });