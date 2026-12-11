
import { Injectable } from "@angular/core";
import { HttpClient, HttpParams } from "@angular/common/http";
import { Observable } from "rxjs";
import { environment } from '../../../environments/environment';

export interface AdminDashboardStats {
  totalUsers: number;
  normalUsers: number;
  recipeCreators: number;
  totalRecipes: number;
  publishedRecipes: number;
  draftRecipes: number;
  totalComments: number;
  totalRatings: number;
}

export interface AdminRecentUser {
  _id: string;
  name: string;
  email: string;
  role: 'USER' | 'RECIPE_CREATOR' | 'ADMIN';
  profileImage?: string;
  createdAt: string;
  isBlocked: boolean;
}

export interface AdminDashboardResponse {
  success: boolean;
  stats: AdminDashboardStats;
  recentUsers: AdminRecentUser[];
}

export interface AdminUsersResponse {
  success: boolean;
  users: AdminRecentUser[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

// Admin Comment Types
export interface AdminComment {
  _id: string;
  text: string;
  isHidden: boolean;
  parentComment: string | null;
  createdAt: string;
  updatedAt: string;

  userId: {
    _id: string;
    name: string;
    email: string;
    profileImage?: string;
    role: 'USER' | 'RECIPE_CREATOR' | 'ADMIN';
  } | null;

  recipeId: {
    _id: string;
    name: string;
    category?: string;
  } | null;
}

export interface AdminCommentsResponse {
  success: boolean;
  comments: AdminComment[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

@Injectable({
  providedIn: 'root'
})
export class AdminService {

  private readonly API_URL = `${environment.apiUrl}/admin`;
  private readonly COMMENT_API_URL = `${environment.apiUrl}/comments`;

  constructor(private http: HttpClient) {}

  // Dashboard
  getDashboardStats(): Observable<AdminDashboardResponse> {
    return this.http.get<AdminDashboardResponse>(
      `${this.API_URL}/dashboard/stats`
    );
  }

  // Users
  getUsers(
    page = 1,
    limit = 10,
    search = '',
    role = ''
  ): Observable<AdminUsersResponse> {

    let params = new HttpParams()
      .set('page', page)
      .set('limit', limit);

    if (search.trim()) {
      params = params.set('search', search.trim());
    }

    if (role) {
      params = params.set('role', role);
    }

    return this.http.get<AdminUsersResponse>(
      `${this.API_URL}/users`,
      { params }
    );
  }

  blockUser(userId: string): Observable<any> {
    return this.http.patch(
      `${this.API_URL}/users/${userId}/block`,
      {}
    );
  }

  unblockUser(userId: string): Observable<any> {
    return this.http.patch(
      `${this.API_URL}/users/${userId}/unblock`,
      {}
    );
  }

  // Comments
  getAllComments(
    page = 1,
    limit = 10,
    search = '',
    status = ''
  ): Observable<AdminCommentsResponse> {

    let params = new HttpParams()
      .set('page', page)
      .set('limit', limit);

    if (search.trim()) {
      params = params.set('search', search.trim());
    }

    if (status) {
      params = params.set('status', status);
    }

    return this.http.get<AdminCommentsResponse>(
      `${this.COMMENT_API_URL}/admin/all`,
      { params }
    );
  }

  moderateComment(
    commentId: string,
    isHidden: boolean
  ): Observable<any> {
    return this.http.patch(
      `${this.COMMENT_API_URL}/${commentId}/moderate`,
      { isHidden }
    );
  }

  deleteComment(commentId: string): Observable<any> {
    return this.http.delete(
      `${this.COMMENT_API_URL}/${commentId}`
    );
  }
}
