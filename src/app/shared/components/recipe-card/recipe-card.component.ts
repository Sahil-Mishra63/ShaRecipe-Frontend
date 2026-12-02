import { Component, OnInit, OnDestroy } from '@angular/core';
import { Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Recipe } from '../../models/recipe.model';
import { RecipeService } from '../../../core/services/recipe.service';

// interface Recipe {
//   id: number;
//   name: string;
//   image: string;
//   category: string;
//   cookingTime: number;
//   difficulty: string;
//   rating: number;
// }

@Component({
  selector: 'app-recipe-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './recipe-card.component.html',
  styleUrl: './recipe-card.component.scss'
})
export class RecipeCardComponent implements OnInit, OnDestroy {
  @Input() recipe!: Recipe;

  isBookmarked = false;

  private bookmarkSubscription?: Subscription;

  constructor(private recipeService: RecipeService, private router: Router) {}

  ngOnInit(): void {
    this.bookmarkSubscription = this.recipeService.bookmarkedIds$.subscribe(ids => {
      this.isBookmarked = ids.includes(this.recipe.id);
    });
  }

  openRecipe(): void {
    this.router.navigate(['/recipes', this.recipe.id]);
  }

  toggleBookmark(event: MouseEvent): void {
    event.stopPropagation();
    this.recipeService.toggleBookmark(this.recipe.id);
  }

  ngOnDestroy(): void {
    this.bookmarkSubscription?.unsubscribe();
  }
}
