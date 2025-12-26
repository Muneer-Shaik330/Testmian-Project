import React, { createContext, useContext, useState, useEffect } from 'react';
import * as localStorageUtils from '../utils/localStorage.js';
import { useAuth } from './AuthContext.jsx';
import { getCategories, createCategory, updateCategory as apiUpdateCategory, deleteCategory as apiDeleteCategory, restoreCategory as apiRestoreCategory } from '../api/categoryService.js';

const CategoryContext = createContext();

export const useCategories = () => {
  const context = useContext(CategoryContext);
  if (!context) {
    throw new Error('useCategories must be used within a CategoryProvider');
  }
  return context;
};

export const CategoryProvider = ({ children }) => {
  const [categories, setCategories] = useState([]);
  const { user } = useAuth();
  
  // Load categories from API on initial load and when user changes
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        // Try to fetch categories from API first
        const apiCategories = await getCategories();
        setCategories(apiCategories);
      } catch (error) {
        console.warn('Failed to fetch categories from API, falling back to localStorage:', error);
        // Fallback to localStorage if API fails
        const savedCategories = localStorageUtils.getCategories();
        setCategories(savedCategories);
      }
    };
    
    if (user) {
      fetchCategories();
    }
  }, [user]);
  
  // Save categories to localStorage whenever they change (for backward compatibility)
  useEffect(() => {
    localStorageUtils.saveCategories(categories);
  }, [categories]);
  
  const addCategory = async (category) => {
    try {
      // Try to add via API first
      const newCategory = await createCategory(category);
      // Update local storage and state
      const localCategory = localStorageUtils.addCategory(category);
      setCategories(prevCategories => [...prevCategories, localCategory]);
      return localCategory;
    } catch (error) {
      console.warn('Failed to add category via API, falling back to localStorage:', error);
      // Fallback to localStorage if API fails
      const newCategory = localStorageUtils.addCategory(category);
      setCategories(prevCategories => [...prevCategories, newCategory]);
      return newCategory;
    }
  };
  
  const updateCategory = async (id, updatedCategory) => {
    try {
      // Try to update via API first
      await apiUpdateCategory(id, updatedCategory);
      // Update local storage and state
      const result = localStorageUtils.updateCategory(id, updatedCategory);
      if (result) {
        setCategories(prevCategories => 
          prevCategories.map(category => category.id === id ? result : category)
        );
      }
      return result;
    } catch (error) {
      console.warn('Failed to update category via API, falling back to localStorage:', error);
      // Fallback to localStorage if API fails
      const result = localStorageUtils.updateCategory(id, updatedCategory);
      if (result) {
        setCategories(prevCategories => 
          prevCategories.map(category => category.id === id ? result : category)
        );
      }
      return result;
    }
  };
  
  const softDeleteCategory = async (id) => {
    try {
      // Try to delete via API first
      await apiDeleteCategory(id);
      // If successful, update local state
      const updatedCategory = localStorageUtils.deleteCategory(id);
      if (updatedCategory) {
        setCategories(prevCategories => 
          prevCategories.map(category => category.id === id ? updatedCategory : category)
        );
      }
    } catch (error) {
      console.warn('Failed to delete category via API, falling back to localStorage:', error);
      // Fallback to localStorage if API fails
      const updatedCategory = localStorageUtils.deleteCategory(id);
      if (updatedCategory) {
        setCategories(prevCategories => 
          prevCategories.map(category => category.id === id ? updatedCategory : category)
        );
      }
    }
  };
  
  const restoreCategory = async (id) => {
    try {
      // Try to restore via API first
      await apiRestoreCategory(id);
      // If successful, update local state
      const updatedCategory = localStorageUtils.restoreCategory(id);
      if (updatedCategory) {
        setCategories(prevCategories => 
          prevCategories.map(category => category.id === id ? updatedCategory : category)
        );
      }
    } catch (error) {
      console.warn('Failed to restore category via API, falling back to localStorage:', error);
      // Fallback to localStorage if API fails
      const updatedCategory = localStorageUtils.restoreCategory(id);
      if (updatedCategory) {
        setCategories(prevCategories => 
          prevCategories.map(category => category.id === id ? updatedCategory : category)
        );
      }
    }
  };
  
  return (
    <CategoryContext.Provider value={{ 
      categories, 
      addCategory,
      updateCategory,
      softDeleteCategory, 
      restoreCategory
    }}>
      {children}
    </CategoryContext.Provider>
  );
};