import { CategoryRepository } from "../../application/ports/CategoryRepository";
import { Category } from "../../domain/entities/Category";

const CATEGORIES_KEY = "categories_v1";

export class LocalCategoryRepository implements CategoryRepository {
  async getCategories(): Promise<Category[]> {
    try {
      return JSON.parse(localStorage.getItem(CATEGORIES_KEY) ?? "[]");
    } catch {
      return [];
    }
  }

  async saveCategory(category: Category): Promise<void> {
    const categories = await this.getCategories();
    const existingIndex = categories.findIndex(c => c.id === category.id);
    if (existingIndex >= 0) {
      categories[existingIndex] = category;
    } else {
      categories.push(category);
    }
    localStorage.setItem(CATEGORIES_KEY, JSON.stringify(categories));
  }

  async deleteCategory(id: string): Promise<void> {
    const categories = await this.getCategories();
    localStorage.setItem(CATEGORIES_KEY, JSON.stringify(categories.filter(c => c.id !== id)));
  }
}
