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
    id: string;
    name: string;
    image: string;
    category: string;
    cookingTime: number;
    difficulty: 'easy' | 'medium' | 'hard';
    rating: number;
    ratingCount?: number;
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

    createdBy?: string | {
        _id: string;
        name: string;
        email?: string;
        profileImage?: string;
    };
    createdAt?: string;
    updatedAt?: string;

}



// export interface Recipe {
//   id: string;
//   _id?: string;
//   name: string;
//   image: string;
//   category: string;
//   cuisine?: string;
//   cookingTime: number;
//   preparationTime?: number;
//   difficulty: string;
//   rating: number;
//   ratingCount?: number;
//   description: string;
//   servings: number;
//   ingredients: Ingredient[];
//   instructions: string[];
//   nutrition: Nutrition;
//   dietaryTags?: string[];
//   keywords?: string[];
//   status?: 'Draft' | 'Published';
//   createdBy?: string;
// }
