
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

import { Recipe } from '../../shared/models/recipe.model';

export interface RecommendedRecipe extends Recipe {
  matchReasons: string[];
  recommendationScore: number;
  _id?: string;
}

interface RecommendationResponse {
  message: string;
  recommendations: RecommendedRecipe[];
}

@Injectable({
  providedIn: 'root'
})
export class RecommendationService {

  private http = inject(HttpClient);

  private apiUrl = `${environment.apiUrl}/recommendations`;

  // Fetch personalized recipe recommendations based on the user's preferences.
  getRecommendations(): Observable<RecommendationResponse> {
    return this.http.get<RecommendationResponse>(this.apiUrl);
  }
}
