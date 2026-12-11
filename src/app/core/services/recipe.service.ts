
import { Injectable } from '@angular/core';
import { BehaviorSubject, map, combineLatest, Observable, tap } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Recipe } from '../../shared/models/recipe.model';
import { AuthService } from './auth.service';
import { environment } from '../../../environments/environment';

interface RecipeApiResponse {
  success: boolean;
  recipes: any[];
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface RecipeRatingResponse {
  success: boolean;
  averageRating: number;
  ratingCount: number;
  userRating: number | null;
}

export interface RecipeComment {
  _id: string;
  userId: {
    _id: string;
    name: string;
    profileImage?: string;
    role?: 'USER' | 'RECIPE_CREATOR' | 'ADMIN';
  } | string;
  recipeId: string;
  parentComment: string | null;
  text: string;
  isHidden: boolean;
  createdAt: string;
  updatedAt: string;
  replies?: RecipeComment[];
}

export interface RecipeCommentsResponse {
  success: boolean;
  comments: RecipeComment[];
}

export interface RecipeCommentsApiResponse {
  success: boolean;
  comments: RecipeComment[];
}

export interface RecipeImageUploadResponse {
  success: boolean;
  message: string;
  imageUrl: string;
  publicId: string;
}

@Injectable({
  providedIn: 'root'
})
export class RecipeService {

  private readonly API_URL = `${environment.apiUrl}/recipes`;
  private readonly RATING_API_URL = `${environment.apiUrl}/ratings`;
  private readonly COMMENT_API_URL = `${environment.apiUrl}/comments`;

  private recipesSubject = new BehaviorSubject<Recipe[]>(
    this.loadCachedRecipes()
  );

  recipe$ = this.recipesSubject.asObservable();

  // Tracks bookmark data separately for each logged in user.
  private activeBookmarkUserId: string | null = null;

  private bookmarkedIdsSubject = new BehaviorSubject<string[]>([]);

  bookmarkedIds$ = this.bookmarkedIdsSubject.asObservable();

  bookmarkedRecipes$ = combineLatest([
    this.bookmarkedIds$,
    this.recipe$
  ]).pipe(
    map(([ids, recipes]) =>
      recipes.filter(recipe => ids.includes(recipe.id))
    )
  );

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {
   
    localStorage.removeItem('sharecipe-bookmarks');

     // Switch bookmark data whenever the authenticated user changes.
    this.authService.currentUser$.subscribe(user => {

      const userId = user?.id ?? null;

      this.activeBookmarkUserId = userId;

      this.bookmarkedIdsSubject.next(
        userId ? this.loadBookmarks(userId) : []
      );

    });
  }

 
// API operations for creating, retrieving, updating and deleting recipes.
  createRecipeApi(recipe: Partial<Recipe>): Observable<any> {
    return this.http.post(`${this.API_URL}`, recipe);
  }

  fetchRecipes(): Observable<any> {
    return this.http.get(`${this.API_URL}`);
  }

  fetchRecipeById(id: string): Observable<any> {
    return this.http.get(`${this.API_URL}/${id}`);
  }

  fetchMyRecipes(): Observable<any> {
    return this.http.get(`${this.API_URL}/my-recipes`);
  }

  fetchAllRecipesForAdmin(): Observable<any> {
    return this.http.get(`${this.API_URL}/admin/all`);
  }

  updateRecipeApi(
    id: string,
    recipe: Partial<Recipe>
  ): Observable<any> {
    return this.http.put(`${this.API_URL}/${id}`, recipe);
  }

  deleteRecipeApi(id: string): Observable<any> {
    return this.http.delete(`${this.API_URL}/${id}`);
  }

  
// Fetch published recipes, normalize their IDs and update the local recipe state.
  loadPublishedRecipes(): Observable<Recipe[]> {
    return this.fetchRecipes().pipe(
      map((response: RecipeApiResponse) => {
        return (response.recipes ?? []).map((recipe: any) => ({
          ...recipe,
          id: recipe._id
        }));
      }),
      tap((recipes: Recipe[]) => {
        this.recipesSubject.next(recipes);
        this.saveCachedRecipes(recipes);

        console.log('Recipes loaded from MongoDB:', recipes);
      })
    );
  }

  // Restore previously cached recipes from local storage.
  private loadCachedRecipes(): Recipe[] {
    try {
      const cached = localStorage.getItem('sharecipe-recipes');

      return cached ? JSON.parse(cached) : [];
    } catch {
      return [];
    }
  }

  // Save the latest recipe list locally for faster access.
  private saveCachedRecipes(recipes: Recipe[]): void {
    try {
      localStorage.setItem(
        'sharecipe-recipes',
        JSON.stringify(recipes)
      );
    } catch (error) {
      console.error('Unable to cache recipes:', error);
    }
  }


  // Retrieve ratings and submit a user's rating for a recipe.
  getRecipeRatings(recipeId: string): Observable<RecipeRatingResponse> {
    return this.http.get<RecipeRatingResponse>(
      `${this.RATING_API_URL}/${recipeId}`
    );
  }

  submitRecipeRating(
    recipeId: string,
    value: number
  ): Observable<any> {
    return this.http.post(
      `${this.RATING_API_URL}/${recipeId}`,
      { value }
    );
  }

  // Retrieve comments and manage recipe discussions.
  getRecipeComments(recipeId: string): Observable<RecipeCommentsResponse> {
    return this.http.get<RecipeCommentsResponse>(
      `${this.COMMENT_API_URL}/${recipeId}`
    );
  }

  addRecipeComment(
    recipeId: string,
    text: string,
    parentComment?: string
  ): Observable<any> {
    return this.http.post(
      `${this.COMMENT_API_URL}/${recipeId}`,
      {
        text,
        ...(parentComment ? { parentComment } : {})
      }
    );
  }

  updateRecipeComment(
    commentId: string,
    text: string
  ): Observable<any> {
    return this.http.put(
      `${this.COMMENT_API_URL}/${commentId}`,
      { text }
    );
  }

  deleteRecipeComment(commentId: string): Observable<any> {
    return this.http.delete(
      `${this.COMMENT_API_URL}/${commentId}`
    );
  }


// Upload a recipe image using FormData.
  uploadRecipeImage(file: File): Observable<RecipeImageUploadResponse> {
    const formData = new FormData();

    formData.append('image', file);

    return this.http.post<RecipeImageUploadResponse>(
      `${this.API_URL}/upload-image`,
      formData
    );
  }

 

  private getBookmarkStorageKey(userId: string): string {
    return `sharecipe-bookmarks-${userId}`;
  }

  private loadBookmarks(userId: string): string[] {
    try {
      const saved = localStorage.getItem(
        this.getBookmarkStorageKey(userId)
      );

      if (!saved) {
        return [];
      }

      const parsed: unknown = JSON.parse(saved);

      return Array.isArray(parsed)
        ? parsed.filter((id): id is string => typeof id === 'string')
        : [];

    } catch (error) {
      console.error('Unable to load bookmarks:', error);
      return [];
    }
  }

  isBookmarked(id: string): boolean {
    return this.bookmarkedIdsSubject.value.includes(id);
  }

  toggleBookmark(id: string): void {

    const userId = this.activeBookmarkUserId;

    // Do not allow bookmarks without a logged-in account.
    if (!userId) {
      return;
    }

    const currentIds = this.bookmarkedIdsSubject.value;

    let updatedIds: string[];

    if (currentIds.includes(id)) {
      updatedIds = currentIds.filter(
        recipeId => recipeId !== id
      );
    } else {
      updatedIds = [...currentIds, id];
    }

    this.bookmarkedIdsSubject.next(updatedIds);

    try {
      localStorage.setItem(
        this.getBookmarkStorageKey(userId),
        JSON.stringify(updatedIds)
      );
    } catch (error) {
      console.error('Unable to save bookmarks:', error);
    }
  }


  // Add a recipe to the current in memory recipe list.
  addRecipe(recipe: Recipe): void {
    const currentRecipes = this.recipesSubject.value;

    const updatedRecipes = [
      recipe,
      ...currentRecipes
    ];

    this.recipesSubject.next(updatedRecipes);

    console.log('Updated recipes', updatedRecipes);
  }

  getRecipes(): Recipe[] {
    return this.recipesSubject.value;
  }

  getRecipeById(id: string): Recipe | undefined {
    return this.recipesSubject.value.find(
      recipe => recipe.id === id
    );
  }

}
