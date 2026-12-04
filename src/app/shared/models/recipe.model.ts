export interface Ingredient{
    name: string;
    quantity: string;
}

export interface Nutrition{
    calories: number;
    protein: number;
    carbohydrates: number;
    fat: number;
}

export interface Recipe{
    id: number;
    name: string;
    image: string;
    category: string;
    cookingTime: number;
    difficulty: 'easy' | 'medium' | 'hard';
    rating: number;
    description: string;
    servings: number;
    ingredients: Ingredient[];
    instructions: string[];
    nutrition: Nutrition;

    cuisine?: string;
    keywords?: string[];
    dietaryTags?: string[];
    preparationTime?: number;
    status?: 'Draft' | 'Published';
}