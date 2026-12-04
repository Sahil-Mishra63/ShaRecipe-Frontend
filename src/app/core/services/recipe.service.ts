import { Injectable } from '@angular/core';
import { BehaviorSubject, map, combineLatest } from 'rxjs';
import { Recipe } from '../../shared/models/recipe.model';

@Injectable({
    providedIn: 'root'
})
export class RecipeService {
    //temporary recipe data for now
    private recipes: Recipe[] = [
        {
            id: 1,
            name: 'Creamy Garlic Pasta',
            image: 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601',
            category: 'Snacks',
            cookingTime: 25,
            difficulty: 'easy',
            rating: 4.8,
            description: 'A rich and creamy pasta dish with a garlic-infused sauce.',
            servings: 2,

            ingredients: [
                { name: 'Pasta', quantity: '200g' },
                { name: 'Butter', quantity: '2 tbsp'},
                { name: 'Garlic', quantity: '4 cloves'},
                { name: 'Fresh Cream', quantity: '150 ml'},
                { name: 'Cheese', quantity: '50g'},
                { name: 'Salt', quantity: 'to taste'},
                { name: 'Black Pepper', quantity: 'to taste'}
            ],

            instructions: [
                'Boil the pasta in salted water until cooked. Reserve some pasta water.',
                'Heat butter in a pan and sauté the minced garlic until fragrant.',
                'Add fresh cream and stir gently.',
                'Add cheese, salt and black pepper.',
                'Add the cooked pasta and mix well.',
                'Add a little pasta water if needed. Serve warm.'
            ],

            nutrition: {
                calories: 420,
                protein: 15,
                carbohydrates: 50,
                fat: 18
            },
            cuisine: 'Italian',
            keywords: ['pasta', 'creamy', 'quick meal'],
            dietaryTags: ['Vegetarian']
        },
        {
            id: 2,
            name: 'Fresh Garden Salad',
            image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd',
            category: 'Breakfast',
            cookingTime: 15,
            difficulty: 'easy',
            rating: 4.7,
            description: 'A refreshing salad packed with fresh vegetables and a light dressing.',
            servings: 2,

            ingredients: [
                { name: 'Lettuce', quantity: '2 cups' },
                { name: 'Cherry tomatoes', quantity: '1 cup' },
                { name: 'Cucumber', quantity: '1 medium' },
                { name: 'Olive oil', quantity: '2 tbsp' },
                { name: 'Lemon juice', quantity: '1 tbsp' },
                { name: 'Salt and pepper', quantity: 'To taste' }
            ],

            instructions: [
                'Wash and dry all vegetables.',
                'Chop the lettuce, cucumber and tomatoes.',
                'Combine the vegetables in a large bowl.',
                'Mix olive oil, lemon juice, salt and pepper.',
                'Pour the dressing over the salad and toss gently.',
                'Serve fresh.'
            ],

            nutrition: {
                calories: 180,
                protein: 5,
                carbohydrates: 18,
                fat: 10
            }
            },

            {
            id: 3,
            name: 'Fluffy Pancakes',
            image: 'https://images.unsplash.com/photo-1528207776546-365bb710ee93',
            category: 'Breakfast',
            cookingTime: 20,
            difficulty: 'easy',
            rating: 4.9,
            description: 'Soft and fluffy pancakes perfect for a delicious breakfast.',
            servings: 2,

            ingredients: [
                { name: 'All-purpose flour', quantity: '1 cup' },
                { name: 'Milk', quantity: '3/4 cup' },
                { name: 'Egg', quantity: '1' },
                { name: 'Sugar', quantity: '2 tbsp' },
                { name: 'Baking powder', quantity: '1 tsp' },
                { name: 'Butter', quantity: '2 tbsp' },
                { name: 'Salt', quantity: 'A pinch' }
            ],

            instructions: [
                'Mix flour, sugar, baking powder and salt in a bowl.',
                'In another bowl, whisk milk, egg and melted butter.',
                'Combine the wet and dry ingredients until just mixed.',
                'Heat a lightly greased pan over medium heat.',
                'Pour batter onto the pan and cook until bubbles appear.',
                'Flip and cook the other side until golden.',
                'Serve with honey, syrup or fresh fruits.'
            ],

            nutrition: {
                calories: 350,
                protein: 10,
                carbohydrates: 45,
                fat: 14
            }
        }
    ];

    private recipesSubject = new BehaviorSubject<Recipe[]>(this.recipes);

    recipe$ = this.recipesSubject.asObservable();

    //bookmark ids
    private bookmarkedIdsSubject = new BehaviorSubject<number[]>(this.loadBookmarks());

    bookmarkedIds$ = this.bookmarkedIdsSubject.asObservable();

    //automatically produce the bookmarked recipe objects

    bookmarkedRecipes$ = combineLatest([
        this.bookmarkedIds$,
        this.recipe$
    ]).pipe(
        map(([ids, recipes]) => recipes.filter(recipe => ids.includes(recipe.id)))
    );

    addRecipe(recipe: Recipe): void {
        const currentRecipes = this.recipesSubject.value;
        const updatedRecipes = [
            recipe,
            ...currentRecipes
        ];

        this.recipesSubject.next(updatedRecipes);
        console.log('Updated recipes',updatedRecipes);
    }

    //return all recipes
    getRecipes(): Recipe[]{
        return this.recipesSubject.value;
    }

    //return one recipe by id
    getRecipeById(id: number): Recipe | undefined {
        return this.recipesSubject.value.find(
            recipe => recipe.id === id
        );
    }

    //check whether a recipe is bookmarked
    isBookmarked(id: number): boolean {
        return this.bookmarkedIdsSubject.value.includes(id);
    }

    //add or remove bookmark
    toggleBookmark(id: number): void{
        const currentIds = this.bookmarkedIdsSubject.value;

        let updatedIds: number[];

        if(currentIds.includes(id)){
            updatedIds = currentIds.filter(recipeId => recipeId !== id);
        } else{
            updatedIds = [...currentIds, id];
        }

        this.bookmarkedIdsSubject.next(updatedIds);

        localStorage.setItem('sharecipe-bookmarks', JSON.stringify(updatedIds));
    }

    //load saved bookmarks from browser storage
    private loadBookmarks(): number[] {
        const saved = localStorage.getItem('sharecipe-bookmarks');
        return saved ? JSON.parse(saved) : [];
    }

}