
import { Component, OnInit, DestroyRef, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { RecipeCardComponent } from '../../shared/components/recipe-card/recipe-card.component';
import { Recipe } from '../../shared/models/recipe.model';
import { RecipeService } from '../../core/services/recipe.service';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';

@Component({
  selector: 'app-fullrecipe',
  standalone: true,
  imports: [
    RouterModule,
    CommonModule,
    RecipeCardComponent,
    FormsModule,
    NavbarComponent
  ],
  templateUrl: './fullrecipe.component.html',
  styleUrl: './fullrecipe.component.scss'
})
export class FullrecipeComponent implements OnInit {

  private destroyRef = inject(DestroyRef);

  recipes: Recipe[] = [];

  isLoading = true;
  errorMessage = '';

  selectedCategory = 'All';
  searchTerm = '';
  ingredientSearch = '';

  categories = [
    'All',
    'Breakfast',
    'Lunch',
    'Dinner',
    'Snacks',
    'Desserts',
    'Beverages'
  ];

  constructor(public recipeService: RecipeService) {}

  // Retries loading recipes when the initial request fails.
  retryLoading(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.recipeService.loadPublishedRecipes()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.isLoading = false;
        },
        error: (error) => {
          console.error(error);
          this.isLoading = false;
          this.errorMessage = 'Unable to load recipes. Please try again.';
        }
      });
  }

  ngOnInit(): void {

    // Subscribe to the shared recipe data
    this.recipeService.recipe$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(recipes => {
        this.recipes = recipes.filter(
          recipe => recipe.status !== 'Draft'
        );
      });

    this.isLoading = this.recipeService.getRecipes().length === 0;
    // Fetch recipes from MongoDB
    this.recipeService.loadPublishedRecipes()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.isLoading = false;
          this.errorMessage = '';
        },
        error: (error) => {
          console.error('Failed to load recipes:', error);
          this.isLoading = false;
          this.errorMessage = 'Unable to load recipes. Please try again.';
        }
      });
  }

  // Updates the selected category used by the recipe filter.
  selectCategory(category: string): void {
    this.selectedCategory = category;
  }

  // Filters recipes by category, search text, and matching ingredients.
  get filteredRecipes(): Recipe[] {

    const search = this.searchTerm.trim().toLowerCase();

    const ingredients = this.ingredientSearch
      .split(',')
      .map(item => item.trim().toLowerCase())
      .filter(item => item.length > 0);

    return this.recipes.filter(recipe => {

      const matchesCategory =
        this.selectedCategory === 'All' ||
        recipe.category.toLowerCase() ===
        this.selectedCategory.toLowerCase();

      const recipeIngredients = (recipe.ingredients ?? [])
        .map(ingredient => ingredient.name.toLowerCase());

      const searchableText = [
        recipe.name,
        recipe.description,
        recipe.category,
        recipe.cuisine ?? '',
        ...(recipe.keywords ?? []),
        ...recipeIngredients
      ]
        .join(' ')
        .toLowerCase();

      const matchesSearch =
        search === '' ||
        searchableText.includes(search);

      const matchesIngredients =
        ingredients.length === 0 ||
        ingredients.some(searchIngredient =>
          recipeIngredients.some(recipeIngredient =>
            recipeIngredient.includes(searchIngredient)
          )
        );

      return (
        matchesCategory &&
        matchesSearch &&
        matchesIngredients
      );
    });
  }
}
