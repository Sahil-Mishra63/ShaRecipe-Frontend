import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Router } from '@angular/router';
import { AuthResponse, AuthUser, LoginPayload, RegisterPayload, UserRole } from '../models/auth.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly API_URL = `${environment.apiUrl}/auth`;
  private readonly TOKEN_KEY = 'sharecipe-token';
  private readonly USER_KEY = 'sharecipe-user';

  // Maintains the current user's authentication state across the application.
  private currentUserSubject = new BehaviorSubject<AuthUser | null>(
    this.loadUser()
  );

  currentUser$ = this.currentUserSubject.asObservable();

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  // Register a new user and save the returned authentication session.
  register(payload: RegisterPayload): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(
      `${this.API_URL}/register`,
      payload
    ).pipe(
      tap(response => this.saveSession(response))
    );
  }

  login(payload: LoginPayload): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(
      `${this.API_URL}/login`,
      payload
    ).pipe(
      tap(response => this.saveSession(response))
    );
  }

  // Store the JWT and user details after successful authentication.
  private saveSession(response: AuthResponse): void {
    sessionStorage.setItem(this.TOKEN_KEY, response.token);

    sessionStorage.setItem(
      this.USER_KEY,
      JSON.stringify(response.user)
    );

    this.currentUserSubject.next(response.user);
  }

  private loadUser(): AuthUser | null {
    const savedUser = sessionStorage.getItem(this.USER_KEY);

    if (!savedUser) {
      return null;
    }

    try {
      return JSON.parse(savedUser) as AuthUser;
    } catch {
      sessionStorage.removeItem(this.USER_KEY);
      sessionStorage.removeItem(this.TOKEN_KEY);
      return null;
    }
  }

  getCurrentUser(): AuthUser | null {
    return this.currentUserSubject.value;
  }

  getUserRole(): UserRole | null {
    return this.getCurrentUser()?.role ?? null;
  }

  getToken(): string | null {
    return sessionStorage.getItem(this.TOKEN_KEY);
  }

  isLoggedIn(): boolean {
    return !!this.getToken() && !!this.getCurrentUser();
  }

  // Check whether the current user has one of the specified roles.
  hasRole(roles: UserRole[]): boolean {
    const role = this.getUserRole();
    return !!role && roles.includes(role);
  }

   // Clear the current session and redirect the user to login.
  logout(): void {
    sessionStorage.removeItem(this.TOKEN_KEY);
    sessionStorage.removeItem(this.USER_KEY);

    this.currentUserSubject.next(null);

    this.router.navigate(['/login']);
  }

  // Redirect users to the appropriate dashboard based on their role.
  redirectByRole(role: UserRole): void {
    switch (role) {
      case 'USER':
        this.router.navigate(['/']);

        break;

      case 'RECIPE_CREATOR':
        this.router.navigate(['/creator/dashboard']);

        break;

      case 'ADMIN':
        this.router.navigate(['/admin/dashboard']);

        break;
    }
  }

  // Update locally stored user details after a profile change.
  updateStoredUser(name: string, profileImage?: string): void {
      const currentUser = this.getCurrentUser();

      if (!currentUser) {
          return;
      }

      const updatedUser: AuthUser = {
          ...currentUser,
          name,
          ...(profileImage !== undefined ? { profileImage } : {})
      };

      sessionStorage.setItem(
          this.USER_KEY,
          JSON.stringify(updatedUser)
      );

      this.currentUserSubject.next(updatedUser);
  }
  

}
