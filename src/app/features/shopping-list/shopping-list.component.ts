
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MealPlanService } from '../../core/services/meal-plan.service';
import { Ingredient } from '../../shared/models/recipe.model';
// import { Recipe } from '../../shared/models/recipe.model';

interface ShoppingItem {
  name: string;
  quantities: {
    quantity: string;
    recipeName: string;
  }[];
  checked: boolean;
}

@Component({
  selector: 'app-shopping-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './shopping-list.component.html',
  styleUrl: './shopping-list.component.scss'
})
export class ShoppingListComponent implements OnInit {

  private mealPlanService = inject(MealPlanService);

  shoppingItems: ShoppingItem[] = [];

  loading = false;
  errorMessage = '';

  weekStartDate = '';
  weekEndDate = '';

  ngOnInit(): void {
    this.setCurrentWeek();
    this.loadShoppingList();
  }

  setCurrentWeek(): void {
    const today = new Date();
    const monday = new Date(today);

    const day = monday.getDay();
    monday.setDate(monday.getDate() - (day === 0 ? 6 : day - 1));

    this.weekStartDate = this.formatDate(monday);

    const sunday = new Date(monday);
    sunday.setDate(sunday.getDate() + 6);

    this.weekEndDate = this.formatDate(sunday);
  }

  formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  loadShoppingList(): void {
    this.loading = true;
    this.errorMessage = '';
    this.shoppingItems = [];

    this.mealPlanService.getWeeklyMealPlan(this.weekStartDate).subscribe({
      next: (response: any) => {
        const plan = response.mealPlan ?? response;

        this.generateShoppingList(plan?.days ?? []);

        this.loading = false;
      },
      error: (error) => {
        console.error('Shopping list error:', error);

        this.errorMessage =
          error.status === 404
            ? 'You have not created a meal plan for this week yet.'
            : 'Unable to load your shopping list. Please try again.';

        this.loading = false;
      }
    });
  }

  generateShoppingList(days: any[]): void {
    const ingredientMap = new Map<string, ShoppingItem>();

    days.forEach(day => {
      day.meals?.forEach((meal: any) => {
        meal.recipes?.forEach((plannedRecipe: any) => {

          const recipe = plannedRecipe.recipeId;

          // The meal-plan API should return populated recipe objects.
          if (!recipe || typeof recipe === 'string') {
            return;
          }

          const recipeName = recipe.name || 'Unknown recipe';

          (recipe.ingredients as Ingredient[] || []).forEach(ingredient => {
            const name = ingredient.name?.trim();

            if (!name) {
              return;
            }

            const key = name.toLowerCase();

            if (!ingredientMap.has(key)) {
              ingredientMap.set(key, {
                name,
                quantities: [],
                checked: false
              });
            }

            ingredientMap.get(key)!.quantities.push({
              quantity: ingredient.quantity || '',
              recipeName
            });
          });
        });
      });
    });

    this.shoppingItems = Array.from(ingredientMap.values())
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  toggleItem(item: ShoppingItem): void {
    item.checked = !item.checked;
  }

  get completedCount(): number {
    return this.shoppingItems.filter(item => item.checked).length;
  }

  get remainingCount(): number {
    return this.shoppingItems.length - this.completedCount;
  }

  get progressPercentage(): number {
    if (!this.shoppingItems.length) {
      return 0;
    }

    return Math.round(
      (this.completedCount / this.shoppingItems.length) * 100
    );
  }

  changeWeek(direction: number): void {
    const date = new Date(`${this.weekStartDate}T00:00:00`);

    date.setDate(date.getDate() + (direction * 7));

    this.weekStartDate = this.formatDate(date);

    const sunday = new Date(date);
    sunday.setDate(sunday.getDate() + 6);

    this.weekEndDate = this.formatDate(sunday);

    this.loadShoppingList();
  }

  goToCurrentWeek(): void {
    this.setCurrentWeek();
    this.loadShoppingList();
  }
}
