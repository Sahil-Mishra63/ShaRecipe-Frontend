import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';

import { MealPlanService } from '../../core/services/meal-plan.service';
import { RecipeService } from '../../core/services/recipe.service';

import { MealType,MealPlanDay,MealSlot,PlannedRecipe,SaveMealPlanPayload } from '../../core/models/meal-plan.model';

interface Recipe {
  id: string;
  name: string;
  image?: string;
  category?: string;
  cuisine?: string;
  cookingTime?: number;
  difficulty?: string;
  servings?: number;
  status?: string;
}

@Component({
  selector: 'app-meal-planner',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './meal-planner.component.html',
  styleUrl: './meal-planner.component.scss'
})
export class MealPlannerComponent implements OnInit, OnDestroy {

  private mealPlanService = inject(MealPlanService);
  private recipeService = inject(RecipeService);

  private subscriptions = new Subscription();

  mealTypes: MealType[] = [
    'BREAKFAST',
    'LUNCH',
    'DINNER',
    'SNACKS'
  ];

  recipes: Recipe[] = [];

  days: MealPlanDay[] = [];

  weekStartDate = '';
  weekEndDate = '';

  loading = false;
  saving = false;

  errorMessage = '';
  successMessage = '';

  showRecipePicker = false;
  selectedDayDate = '';
  selectedMealType: MealType | null = null;

  // Initializes the current week, loads available recipes, and fetches the meal plan.
  ngOnInit(): void {
      this.initializeCurrentWeek();
      this.loadRecipes();
      this.loadWeeklyPlan();
  }

  // Unsubscribes from active subscriptions when the component is destroyed.
  ngOnDestroy(): void {
      this.subscriptions.unsubscribe();
  }

  private getLocalDateString(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  // Calculates the Monday of the week containing the given date
  private getMonday(date: Date): Date {
    const monday = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate()
    );

    const day = monday.getDay();
    const difference = day === 0 ? -6 : 1 - day;

    monday.setDate(monday.getDate() + difference);

    return monday;
  }

  // Calculates Sunday based on the week's Monday.
  private getSunday(monday: Date): Date {
    const sunday = new Date(monday);

    sunday.setDate(sunday.getDate() + 6);

    return sunday;
  }

  // Sets the planner to the current week.
  private initializeCurrentWeek(): void {
    const monday = this.getMonday(new Date());

    this.setWeek(monday);
  }

  // Updates the selected week and generates its seven-day structure.
  private setWeek(monday: Date): void {
    this.weekStartDate = this.getLocalDateString(monday);

    const sunday = this.getSunday(monday);

    this.weekEndDate = this.getLocalDateString(sunday);

    this.generateEmptyWeek();

    this.loadWeeklyPlan();
  }

  get weekLabel(): string {
    const start = new Date(`${this.weekStartDate}T12:00:00`);
    const end = new Date(`${this.weekEndDate}T12:00:00`);

    const options: Intl.DateTimeFormatOptions = {
      day: 'numeric',
      month: 'short'
    };

    return `${start.toLocaleDateString('en-IN', options)} - ${end.toLocaleDateString('en-IN', {
      ...options,
      year: 'numeric'
    })}`;
  }

  getDayName(dateString: string): string {
    const date = new Date(`${dateString}T12:00:00`);

    return date.toLocaleDateString('en-IN', {
      weekday: 'long'
    });
  }

  getFormattedDate(dateString: string): string {
    const date = new Date(`${dateString}T12:00:00`);

    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short'
    });
  }

  // Moves the planner back by one week.
  previousWeek(): void {
    const monday = new Date(`${this.weekStartDate}T12:00:00`);

    monday.setDate(monday.getDate() - 7);

    this.setWeek(monday);
  }

  // Moves the planner forward by one week.
  nextWeek(): void {
    const monday = new Date(`${this.weekStartDate}T12:00:00`);

    monday.setDate(monday.getDate() + 7);

    this.setWeek(monday);
  }

  // Returns the planner to the current week.
  goToCurrentWeek(): void {
    this.setWeek(this.getMonday(new Date()));
  }

// Creates seven days with empty slots for each meal type.
  private generateEmptyWeek(): void {
    const monday = new Date(`${this.weekStartDate}T12:00:00`);

    this.days = [];

    for (let index = 0; index < 7; index++) {
      const currentDate = new Date(monday);

      currentDate.setDate(currentDate.getDate() + index);

      const dateString = this.getLocalDateString(currentDate);

      const meals: MealSlot[] = this.mealTypes.map(type => ({
        type,
        recipes: []
      }));

      this.days.push({
        date: dateString,
        meals
      });
    }
  }

 
  // Loads published recipes into the recipe picker.
  private loadRecipes(): void {
    this.recipeService.loadPublishedRecipes();

    const recipeSubscription = this.recipeService.recipe$.subscribe({
      next: (recipes: Recipe[]) => {
        this.recipes = recipes;
      },
      error: (error) => {
        console.error('Error loading recipes:', error);
      }
    });

    this.subscriptions.add(recipeSubscription);
  }


  // Fetches the saved meal plan for the selected week.
  loadWeeklyPlan(): void {
    if (!this.weekStartDate) {
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    const subscription = this.mealPlanService
      .getWeeklyMealPlan(this.weekStartDate)
      .subscribe({
        next: (response) => {
          if (response.mealPlan) {
            this.days = response.mealPlan.days;
          } else {
            this.generateEmptyWeek();
          }

          this.loading = false;
        },
        error: (error) => {
          console.error('Error loading meal plan:', error);

          this.errorMessage =
            error.error?.message || 'Unable to load your weekly meal plan.';

          this.loading = false;
        }
      });

    this.subscriptions.add(subscription);
  }

 
  // Finds a meal slot for the given day and meal type.
  getMealSlot(
    day: MealPlanDay,
    type: MealType
  ): MealSlot | undefined {
    return day.meals.find(meal => meal.type === type);
  }

  getMealLabel(type: MealType): string {
    const labels: Record<MealType, string> = {
      BREAKFAST: 'Breakfast',
      LUNCH: 'Lunch',
      DINNER: 'Dinner',
      SNACKS: 'Snacks'
    };

    return labels[type];
  }


  // Opens the recipe picker for the selected day and meal.
  openRecipePicker(
    dayDate: string,
    mealType: MealType
  ): void {
    this.selectedDayDate = dayDate;
    this.selectedMealType = mealType;
    this.showRecipePicker = true;

    this.errorMessage = '';
    this.successMessage = '';
  }

  closeRecipePicker(): void {
    this.showRecipePicker = false;
    this.selectedDayDate = '';
    this.selectedMealType = null;
  }

  // Adds a recipe to the selected meal while preventing duplicates.
  addRecipeToMeal(recipe: Recipe): void {
    if (!this.selectedMealType || !this.selectedDayDate) {
      return;
    }

    const day = this.days.find(
      item => item.date === this.selectedDayDate
    );

    if (!day) {
      return;
    }

    const meal = this.getMealSlot(day, this.selectedMealType);

    if (!meal) {
      return;
    }

    const alreadyAdded = meal.recipes.some(item => {
      return this.getRecipeId(item) === recipe.id;
    });

    if (alreadyAdded) {
      this.errorMessage = 'This recipe is already added to this meal.';
      return;
    }

    meal.recipes.push({
      recipeId: recipe.id,
      servings: recipe.servings || 1
    });

    this.closeRecipePicker();
    this.errorMessage = '';
  }

  
  // Removes a recipe from the specified meal slot.
  removeRecipeFromMeal(
    dayDate: string,
    mealType: MealType,
    recipeIndex: number
  ): void {
    const day = this.days.find(
      item => item.date === dayDate
    );

    if (!day) {
      return;
    }

    const meal = this.getMealSlot(day, mealType);

    if (!meal) {
      return;
    }

    meal.recipes.splice(recipeIndex, 1);
  }


  getRecipeId(item: PlannedRecipe): string {
    if (typeof item.recipeId === 'string') {
      return item.recipeId;
    }

    return item.recipeId?._id || '';
  }

  getRecipeDetails(item: PlannedRecipe): Recipe | undefined {
    const recipeId = this.getRecipeId(item);

    return this.recipes.find(
      recipe => recipe.id === recipeId
    );
  }

  // Prepares and saves the complete seven-day meal plan.
  saveMealPlan(): void {
    if (this.saving || this.days.length !== 7) {
      return;
    }

    this.saving = true;
    this.errorMessage = '';
    this.successMessage = '';

    const payload: SaveMealPlanPayload = {
      weekStartDate: this.weekStartDate,

      days: this.days.map(day => ({
        date: day.date,

        meals: day.meals.map(meal => ({
          type: meal.type,

          recipes: meal.recipes.map(item => ({
            recipeId: this.getRecipeId(item),
            servings: item.servings
          }))
        }))
      }))
    };

    const subscription = this.mealPlanService
      .saveWeeklyMealPlan(payload)
      .subscribe({
        next: (response) => {
          this.days = response.mealPlan.days;

          this.successMessage = response.message ||
            'Your meal plan has been saved successfully.';

          this.saving = false;
        },
        error: (error) => {
          console.error('Error saving meal plan:', error);

          this.errorMessage =
            error.error?.message || 'Unable to save your meal plan.';

          this.saving = false;
        }
      });

    this.subscriptions.add(subscription);
  }

  // Deletes the selected week's meal plan after user confirmation.
  deleteMealPlan(): void {
    if (this.saving) {
      return;
    }

    const confirmed = window.confirm(
      'Are you sure you want to delete this entire weekly meal plan?'
    );

    if (!confirmed) {
      return;
    }

    this.saving = true;
    this.errorMessage = '';
    this.successMessage = '';

    const subscription = this.mealPlanService
      .deleteWeeklyMealPlan(this.weekStartDate)
      .subscribe({
        next: (response) => {
          this.generateEmptyWeek();

          this.successMessage = response.message;
          this.saving = false;
        },
        error: (error) => {
          console.error('Error deleting meal plan:', error);

          this.errorMessage =
            error.error?.message || 'Unable to delete your meal plan.';

          this.saving = false;
        }
      });

    this.subscriptions.add(subscription);
  }

}
