import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Recipe } from '../../shared/models/recipe.model';
import { RecipeService } from '../../core/services/recipe.service';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';

@Component({
  selector: 'app-creator-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, NavbarComponent],
  templateUrl: './creator-dashboard.component.html',
  styleUrl: './creator-dashboard.component.scss'
})
export class CreatorDashboardComponent implements OnInit{

  recipes: Recipe[] = [];

  loading = true;
  errorMessage = '';
  deletingRecipeId: string | null = null;

  constructor(private recipeService: RecipeService) {}

  ngOnInit(): void {
    this.loadMyRecipes();
  }

  // Fetch recipes belonging to the logged-in creator
  loadMyRecipes(): void {

    this.loading = true;
    this.errorMessage = '';

    this.recipeService.fetchMyRecipes().subscribe({

      next: (response) => {

        this.recipes = (response.recipes ?? []).map((recipe: any) => ({
          ...recipe,
          id: recipe._id ?? recipe.id
        }));

        this.loading = false;
      },

      error: (error) => {

        console.error('Error loading creator recipes:', error);

        this.errorMessage =
          error.error?.message ||
          'Unable to load your recipes. Please try again.';

        this.loading = false;
      }

    });
  }

  // Dashboard statistics
  get totalRecipes(): number {
    return this.recipes.length;
  }

  get publishedRecipes(): number {
    return this.recipes.filter(
      recipe => recipe.status === 'Published'
    ).length;
  }

  get draftRecipes(): number {
    return this.recipes.filter(
      recipe => recipe.status === 'Draft'
    ).length;
  }

  // Delete a recipe
  deleteRecipe(recipe: Recipe): void {

    const confirmed = window.confirm(
      `Are you sure you want to delete "${recipe.name}"?`
    );

    if (!confirmed) {
      return;
    }

    this.deletingRecipeId = recipe.id;

    this.recipeService.deleteRecipeApi(recipe.id).subscribe({

      next: () => {

        this.recipes = this.recipes.filter(
          item => item.id !== recipe.id
        );

        this.deletingRecipeId = null;
      },

      error: (error) => {

        console.error('Error deleting recipe:', error);

        alert(
          error.error?.message ||
          'Unable to delete this recipe. Please try again.'
        );

        this.deletingRecipeId = null;
      }

    });
  }

}
