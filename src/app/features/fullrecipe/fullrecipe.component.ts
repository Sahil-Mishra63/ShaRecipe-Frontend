import { Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { RecipeCardComponent } from '../../shared/components/recipe-card/recipe-card.component';
import { Recipe } from '../../shared/models/recipe.model';
import { RecipeService } from '../../core/services/recipe.service';
import {FormsModule} from '@angular/forms';


@Component({
  selector: 'app-fullrecipe',
  standalone: true,
  imports: [RouterModule, CommonModule, RecipeCardComponent, FormsModule],
  templateUrl: './fullrecipe.component.html',
  styleUrl: './fullrecipe.component.scss'
})
export class FullrecipeComponent implements OnInit{
  
  recipes: Recipe[] = [];
  selectedCategory: string = 'All';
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

  constructor(private recipeService: RecipeService) {}
 
  ngOnInit(): void {
    this.recipeService.recipe$.subscribe(recipes => {
      this.recipes = recipes.filter(
        recipe => recipe.status !== 'Draft'
      );
    });
  }

  selectCategory(category: string): void{
    this.selectedCategory = category;
  }

  get filteredRecipes(): Recipe[]{
    const search = this.searchTerm.trim().toLowerCase();

    const ingredients = this.ingredientSearch.split(',').map(item => item.trim().toLowerCase()).filter(item => item.length > 0);

    return this.recipes.filter(recipe => {
      
      const matchesCategory = this.selectedCategory === 'All' || recipe.category.toLowerCase() === this.selectedCategory.toLowerCase();

      const recipeIngredients = recipe.ingredients.map(ingredient => ingredient.name.toLowerCase());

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

      // Ingredient-based search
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
