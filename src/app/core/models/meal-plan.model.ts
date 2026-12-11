
export type MealType =
  | 'BREAKFAST'
  | 'LUNCH'
  | 'DINNER'
  | 'SNACKS';

export interface PlannedRecipe {
  _id?: string;
  recipeId: string | RecipeSummary;
  servings: number;
}

export interface RecipeSummary {
  _id: string;
  name: string;
  image?: string;
  category?: string;
  cuisine?: string;
  cookingTime?: number;
  servings?: number;
  ingredients?: {
    name: string;
    quantity: string;
  }[];
  nutrition?: {
    calories?: number;
    protein?: number;
    carbohydrates?: number;
    fats?: number;
  };
  status?: string;
}

export interface MealSlot {
  type: MealType;
  recipes: PlannedRecipe[];
}

export interface MealPlanDay {
  date: string;
  meals: MealSlot[];
}

export interface MealPlan {
  _id: string;
  userId: string;
  weekStartDate: string;
  days: MealPlanDay[];
  createdAt?: string;
  updatedAt?: string;
}

export interface MealPlanResponse {
  success: boolean;
  mealPlan: MealPlan | null;
}

export interface SaveMealPlanPayload {
  weekStartDate: string;
  days: MealPlanDay[];
}

export interface SaveMealPlanResponse {
  success: boolean;
  message: string;
  mealPlan: MealPlan;
}

export interface DeleteMealPlanResponse {
  success: boolean;
  message: string;
}
