import { ApiHabitRepository } from "../../infrastructure/storage/ApiHabitRepository";
import { ApiCategoryRepository } from "../../infrastructure/storage/ApiCategoryRepository";

export const repositories = {
  habitRepository: new ApiHabitRepository(),
  categoryRepository: new ApiCategoryRepository(),
};
