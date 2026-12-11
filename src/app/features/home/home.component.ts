
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { FooterComponent } from '../../shared/components/footer/footer.component';
import { RecipeCardComponent } from '../../shared/components/recipe-card/recipe-card.component';

import { RecipeService } from '../../core/services/recipe.service';
import { RecommendationService } from '../../core/services/recommendation.service';

import { Recipe } from '../../shared/models/recipe.model';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    NavbarComponent,
    FooterComponent,
    RecipeCardComponent
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit {

  featuredRecipes: Recipe[] = [];

  recommendedRecipes: Recipe[] = [];

  recommendationsLoading = false;
  recommendationError = '';

  constructor(
    private recipeService: RecipeService,
    private recommendationService: RecommendationService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.featuredRecipes = this.recipeService.getRecipes();

    this.loadRecommendations();
  }

  loadRecommendations(): void {
    // Recommendations are only available to logged-in users.
    const currentUser = this.authService.getCurrentUser();

    if (!currentUser) {
      return;
    }

    this.recommendationsLoading = true;
    this.recommendationError = '';

    this.recommendationService.getRecommendations().subscribe({
      next: (response) => {

        this.recommendedRecipes = response.recommendations.map(recipe => ({
          ...recipe,
          id: recipe._id || recipe.id
        }));

        this.recommendationsLoading = false;
      },

      error: (error) => {
        console.error('Unable to load recommendations:', error);

        this.recommendationError =
          'We could not load your recommendations right now.';

        this.recommendationsLoading = false;
      }
    });
  }

  searchQuery: string = '';

  searchRecipes(): void {
    const query = this.searchQuery.trim();

    if (!query) {
      return;
    }

    console.log('Searching for:', query);
  }

}
