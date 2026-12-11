
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';

import { RecipeService, RecipeComment } from '../../core/services/recipe.service';
import { AuthService } from '../../core/services/auth.service';
// import { Recipe } from '../../shared/models/recipe.model';
import { Recipe } from '../../shared/models/recipe.model';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-recipe-details',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './recipe-details.component.html',
  styleUrl: './recipe-details.component.scss'
})
export class RecipeDetailsComponent implements OnInit, OnDestroy {

  recipe?: Recipe;

  loading = true;
  errorMessage = '';

  rating = 0;
  userRating = 0;
  ratingCount = 0;
  submittingRating = false;

  comments: RecipeComment[] = [];
  commentText = '';
  submittingComment = false;

  replyToId: string | null = null;
  editingCommentId: string | null = null;
  editText = '';

  private destroy$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private recipeService: RecipeService,
    public authService: AuthService
  ) {}

  // Reads the recipe ID from the route and loads its details, ratings, and comments.
  ngOnInit(): void {
    this.route.paramMap
      .pipe(takeUntil(this.destroy$))
      .subscribe(params => {
        const id = params.get('id');

        if (!id) {
          this.loading = false;
          this.errorMessage = 'Invalid recipe ID.';
          return;
        }

        this.loadRecipe(id);
        this.loadRatings(id);
        this.loadComments(id);
      });
  }

  // Fetches recipe details using its ID.
  loadRecipe(id: string): void {
    this.loading = true;
    this.errorMessage = '';
    this.recipe = undefined;

    this.recipeService.fetchRecipeById(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          const data = response.recipe;

          if (!data) {
            this.errorMessage = 'Recipe not found.';
            this.loading = false;
            return;
          }

          this.recipe = {
            ...data,
            id: data._id ?? data.id
          };

          this.loading = false;
        },
        error: (error) => {
          console.error('Recipe details error:', error);

          this.errorMessage = error.status === 404
            ? 'This recipe could not be found or may have been removed.'
            : 'Unable to load recipe details. Please try again.';

          this.loading = false;
        }
      });
  }

  // Retrieves the ratings.
  loadRatings(recipeId: string): void {
    this.recipeService.getRecipeRatings(recipeId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.rating = response.averageRating ?? 0;
          this.ratingCount = response.ratingCount ?? 0;
          this.userRating = response.userRating ?? 0;

          if (this.recipe) {
            this.recipe = {
              ...this.recipe,
              rating: this.rating,
              ratingCount: this.ratingCount
            }
          }
        },
        error: (error) => console.error('Rating load error:', error)
      });
  }

  // Submits the user's rating and refreshes the updated rating details.
  submitRating(value: number): void {
    if (!this.authService.isLoggedIn() || !this.recipe?.id) {
      return;
    }

    this.submittingRating = true;

    this.recipeService.submitRecipeRating(this.recipe.id, value)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.userRating = value;
          this.loadRatings(this.recipe!.id);
          this.submittingRating = false;
        },
        error: (error) => {
          console.error('Rating submission error:', error);
          this.submittingRating = false;
        }
      });
  }

  // Fetches all comments and replies associated with the recipe.
  loadComments(recipeId: string): void {
    this.recipeService.getRecipeComments(recipeId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.comments = response.comments ?? [];
        },
        error: (error) => console.error('Comments load error:', error)
      });
  }

  // Adds a new comment or a reply to an existing comment.
  addComment(parentComment?: string): void {
    if (!this.authService.isLoggedIn() || !this.recipe?.id) {
      return;
    }

    const text = this.commentText.trim();

    if (!text) {
      return;
    }

    this.submittingComment = true;

    this.recipeService.addRecipeComment(
      this.recipe.id,
      text,
      parentComment
    )
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.commentText = '';
          this.replyToId = null;
          this.submittingComment = false;
          this.loadComments(this.recipe!.id);
        },
        error: (error) => {
          console.error('Comment submission error:', error);
          this.submittingComment = false;
        }
      });
  }

  startReply(commentId: string): void {
    this.replyToId = commentId;
    this.commentText = '';
  }

  cancelReply(): void {
    this.replyToId = null;
    this.commentText = '';
  }

  // Loads an existing comment into the edit field.
  startEdit(comment: RecipeComment): void {
    this.editingCommentId = comment._id;
    this.editText = comment.text;
  }

  cancelEdit(): void {
    this.editingCommentId = null;
    this.editText = '';
  }

  // Saves the edited comment and refreshes the comment list.
  saveEdit(commentId: string): void {
    const text = this.editText.trim();

    if (!text) {
      return;
    }

    this.recipeService.updateRecipeComment(commentId, text)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.cancelEdit();
          if (this.recipe?.id) {
            this.loadComments(this.recipe.id);
          }
        },
        error: (error) => console.error('Comment update error:', error)
      });
  }

   // Deletes a comment after the user confirms the action.
  deleteComment(commentId: string): void {
    if (!confirm('Are you sure you want to delete this comment?')) {
      return;
    }

    this.recipeService.deleteRecipeComment(commentId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          if (this.recipe?.id) {
            this.loadComments(this.recipe.id);
          }
        },
        error: (error) => console.error('Comment delete error:', error)
      });
  }

  // Checks whether the comment belongs to the currently logged-in user.
  isOwnComment(comment: RecipeComment): boolean {
    const currentUser = this.authService.getCurrentUser();

    if (!currentUser) {
      return false;
    }

    const commentUserId = typeof comment.userId === 'string'
      ? comment.userId
      : comment.userId?._id;

    return commentUserId === currentUser.id;
  }

  // Returns the comment author's name, with a fallback for unavailable user data.
  getCommentAuthor(comment: RecipeComment): string {
    if (typeof comment.userId === 'string') {
      return 'User';
    }

    return comment.userId?.name ?? 'User';
  }

  // Cleans up subscriptions when leaving the recipe details page.
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
