
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { Recipe } from '../../shared/models/recipe.model';
import { RecipeService } from '../../core/services/recipe.service';

@Component({
  selector: 'app-creator-drafts',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './creator-drafts.component.html',
  styleUrl: './creator-drafts.component.scss'
})
export class CreatorDraftsComponent implements OnInit {

  drafts: Recipe[] = [];

  loading = true;
  errorMessage = '';
  processingId: string | null = null;

  constructor(private recipeService: RecipeService) {}

  ngOnInit(): void {
    this.loadDrafts();
  }

  loadDrafts(): void {
    this.loading = true;
    this.errorMessage = '';

    this.recipeService.fetchMyRecipes().subscribe({

      next: (response) => {
        const allRecipes: Recipe[] = (response.recipes ?? []).map(
          (recipe: any) => ({
            ...recipe,
            id: recipe._id ?? recipe.id
          })
        );

        this.drafts = allRecipes.filter(
          recipe => recipe.status === 'Draft'
        );

        this.loading = false;
      },

      error: (error) => {
        console.error('Unable to load drafts:', error);

        this.errorMessage =
          error.error?.message || 'Unable to load your drafts.';

        this.loading = false;
      }

    });
  }

  publishDraft(recipe: Recipe): void {

    if (!confirm(`Publish "${recipe.name}"?`)) {
      return;
    }

    this.processingId = recipe.id;

    this.recipeService.updateRecipeApi(recipe.id, {
      status: 'Published'
    }).subscribe({

      next: () => {
        this.drafts = this.drafts.filter(
          item => item.id !== recipe.id
        );

        this.processingId = null;
      },

      error: (error) => {
        console.error('Unable to publish draft:', error);

        alert(
          error.error?.message || 'Unable to publish this recipe.'
        );

        this.processingId = null;
      }

    });
  }

  deleteDraft(recipe: Recipe): void {

    if (!confirm(`Permanently delete "${recipe.name}"?`)) {
      return;
    }

    this.processingId = recipe.id;

    this.recipeService.deleteRecipeApi(recipe.id).subscribe({

      next: () => {
        this.drafts = this.drafts.filter(
          item => item.id !== recipe.id
        );

        this.processingId = null;
      },

      error: (error) => {
        console.error('Unable to delete draft:', error);

        alert(
          error.error?.message || 'Unable to delete this draft.'
        );

        this.processingId = null;
      }

    });
  }

}
