import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from '../services/auth.service';
import { UserRole } from '../models/auth.model';

// Restrict route access based on the user's assigned role.
export const roleGuard: CanActivateFn = (route) => {

  const authService = inject(AuthService);
  const router = inject(Router);

  const allowedRoles = route.data['roles'] as UserRole[];

  if (!authService.isLoggedIn()) {
    return router.createUrlTree(['/login']);
  }

  if (authService.hasRole(allowedRoles)) {
    return true;
  }

  // Redirect logged in users to their own destination
  const role = authService.getUserRole();

  switch (role) {
    case 'USER':
      return router.createUrlTree(['/']);

    case 'RECIPE_CREATOR':
      return router.createUrlTree(['/creator/dashboard']);

    case 'ADMIN':
      return router.createUrlTree(['/admin/dashboard']);

    default:
      return router.createUrlTree(['/login']);
  }
};