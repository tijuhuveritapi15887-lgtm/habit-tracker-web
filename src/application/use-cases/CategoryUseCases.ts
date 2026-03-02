import { CategoryRepository } from "../ports/CategoryRepository";
import { Category } from "../../domain/entities/Category";
import { DomainError } from "../../domain/errors/DomainError";

// Generate ID without crypto.randomUUID (for HTTP support)
const generateId = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

export class CategoryUseCases {
  constructor(private repo: CategoryRepository) {}

  async getCategories(): Promise<Category[]> {
    return this.repo.getCategories();
  }

  async addCategory(name: string, color: string): Promise<Category> {
    if (!name.trim()) {
      throw new DomainError("Название категории не может быть пустым");
    }
    
    const category: Category = {
      id: generateId(),
      name: name.trim(),
      color,
      createdAt: new Date().toISOString()
    };
    await this.repo.saveCategory(category);
    return category;
  }

  async deleteCategory(id: string): Promise<void> {
    await this.repo.deleteCategory(id);
  }
}
