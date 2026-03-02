import { useState, useEffect, useCallback } from "react";
import { repositories } from "../../app/providers/repositories";
import { CategoryUseCases } from "../../application/use-cases/CategoryUseCases";
import { Category } from "../../domain/entities/Category";

const useCases = new CategoryUseCases(repositories.categoryRepository);

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const c = await useCases.getCategories();
      setCategories(c);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось загрузить категории");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const addCategory = async (name: string, color: string) => {
    try {
      await useCases.addCategory(name, color);
      await loadData();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось добавить категорию");
      return false;
    }
  };

  const deleteCategory = async (id: string) => {
    try {
      await useCases.deleteCategory(id);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось удалить категорию");
    }
  };

  return { categories, loading, error, addCategory, deleteCategory };
}
