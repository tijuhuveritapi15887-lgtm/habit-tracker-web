import { CategoryRepository } from "../../application/ports/CategoryRepository";
import { Category } from "../../domain/entities/Category";

const API_BASE = import.meta.env.VITE_API_URL || "http://216.57.105.224:5000/api";

const getAuthHeaders = () => {
  const token = localStorage.getItem('auth_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  };
};

export class ApiCategoryRepository implements CategoryRepository {
  async getCategories(): Promise<Category[]> {
    try {
      const response = await fetch(`${API_BASE}/categories`, {
        headers: getAuthHeaders()
      });
      if (!response.ok) throw new Error('Failed to fetch categories');
      return await response.json();
    } catch (error) {
      console.error('Error fetching categories:', error);
      return [];
    }
  }

  async saveCategory(category: Category): Promise<void> {
    try {
      const response = await fetch(`${API_BASE}/categories`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(category)
      });
      if (!response.ok) throw new Error('Failed to save category');
    } catch (error) {
      console.error('Error saving category:', error);
      throw error;
    }
  }

  async deleteCategory(id: string): Promise<void> {
    try {
      const response = await fetch(`${API_BASE}/categories/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      if (!response.ok) throw new Error('Failed to delete category');
    } catch (error) {
      console.error('Error deleting category:', error);
      throw error;
    }
  }
}
