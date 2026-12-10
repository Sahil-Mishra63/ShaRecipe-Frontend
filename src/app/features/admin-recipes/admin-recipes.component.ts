
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { RecipeService } from '../../core/services/recipe.service';

interface AdminRecipe {
  _id: string;
  name: string;
  image?: string;
  category?: string;
  cuisine?: string;
  cookingTime?: number;
  difficulty?: string;
  rating?: number;
  status?: string;
  createdBy?: {
    name?: string;
    email?: string;
  } | string;
  createdAt?: string;
}

@Component({
  selector: 'app-admin-recipes',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './admin-recipes.component.html',
  styleUrl: './admin-recipes.component.scss'
})
export class AdminRecipesComponent implements OnInit {

  recipes: AdminRecipe[] = [];
  loading = true;
  errorMessage = '';
  actionMessage = '';

  searchTerm = '';
  selectedCategory = '';
  selectedStatus = '';

  constructor(private recipeService: RecipeService) {}

  ngOnInit(): void {
    this.loadRecipes();
  }

  loadRecipes(): void {
    this.loading = true;
    this.errorMessage = '';

    this.recipeService.fetchAllRecipesForAdmin().subscribe({
      next: (response: any) => {
        this.recipes = response.recipes || [];
        this.loading = false;
      },
      error: (error) => {
        console.error('Admin recipes loading error:', error);
        this.errorMessage =
          error.error?.message || 'Unable to load recipes.';
        this.loading = false;
      }
    });
  }

  get filteredRecipes(): AdminRecipe[] {
    const search = this.searchTerm.trim().toLowerCase();

    return this.recipes.filter(recipe => {
      const matchesSearch =
        !search ||
        recipe.name?.toLowerCase().includes(search) ||
        recipe.cuisine?.toLowerCase().includes(search) ||
        recipe.category?.toLowerCase().includes(search);

      const matchesCategory =
        !this.selectedCategory ||
        recipe.category === this.selectedCategory;

      const matchesStatus =
        !this.selectedStatus ||
        recipe.status === this.selectedStatus;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }

  deleteRecipe(recipe: AdminRecipe): void {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${recipe.name}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    this.actionMessage = '';

    this.recipeService.deleteRecipeApi(recipe._id).subscribe({
      next: (response: any) => {
        this.recipes = this.recipes.filter(
          item => item._id !== recipe._id
        );

        this.actionMessage =
          response.message || 'Recipe deleted successfully.';
      },
      error: (error) => {
        console.error('Recipe deletion error:', error);
        this.errorMessage =
          error.error?.message || 'Unable to delete this recipe.';
      }
    });
  }

  getCreatorName(recipe: AdminRecipe): string {
    if (!recipe.createdBy) return 'Unknown';

    if (typeof recipe.createdBy === 'string') {
      return 'Recipe Creator';
    }

    return recipe.createdBy.name || 'Recipe Creator';
  }

  formatDate(date?: string): string {
    if (!date) return '—';

    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

  get publishedCount(): number {
    return this.recipes.filter(r => r.status === 'Published').length;
  }

  get draftCount(): number {
    return this.recipes.filter(r => r.status === 'Draft').length;
  }
}
