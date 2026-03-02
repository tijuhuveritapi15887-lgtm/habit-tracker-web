import { Category } from "../../domain/entities/Category";

export interface CategoryRepository {
  getCategories(): Promise<Category[]>;
  saveCategory(category: Category): Promise<void>;
  deleteCategory(id: string): Promise<void>;
}
