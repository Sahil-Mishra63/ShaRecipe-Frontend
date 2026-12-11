
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

import { AuthService } from './auth.service';
import { environment } from '../../../environments/environment';

import {
  MealPlanResponse,
  SaveMealPlanPayload,
  SaveMealPlanResponse,
  DeleteMealPlanResponse
} from '../models/meal-plan.model';

@Injectable({
  providedIn: 'root'
})
export class MealPlanService {

  private http = inject(HttpClient);
  private authService = inject(AuthService);

  private readonly API_URL = `${environment.apiUrl}/meal-plans`;

  private getHeaders(): HttpHeaders {
    const token = this.authService.getToken();

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  // Retrieve the meal plan for a specific week.
  getWeeklyMealPlan(weekStartDate: string): Observable<MealPlanResponse> {
    return this.http.get<MealPlanResponse>(
      `${this.API_URL}/week`,
      {
        headers: this.getHeaders(),
        params: { weekStartDate }
      }
    );
  }

  // Save or update the user's weekly meal plan.
  saveWeeklyMealPlan(
    payload: SaveMealPlanPayload
  ): Observable<SaveMealPlanResponse> {
    return this.http.put<SaveMealPlanResponse>(
      `${this.API_URL}/week`,
      payload,
      {
        headers: this.getHeaders()
      }
    );
  }

  // Delete the meal plan for the specified week.
  deleteWeeklyMealPlan(
    weekStartDate: string
  ): Observable<DeleteMealPlanResponse> {
    return this.http.delete<DeleteMealPlanResponse>(
      `${this.API_URL}/week`,
      {
        headers: this.getHeaders(),
        params: { weekStartDate }
      }
    );
  }
}
