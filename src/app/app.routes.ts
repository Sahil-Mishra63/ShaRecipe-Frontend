import { Routes } from '@angular/router';
import { HomeComponent } from './features/home/home.component';
import { ProfileComponent } from './features/profile/profile.component';
import { FullrecipeComponent } from './features/fullrecipe/fullrecipe.component';
import { BookmarksComponent } from './features/bookmarks/bookmarks.component';
import { RecipeDetailsComponent } from './features/recipe-details/recipe-details.component';
import { CreateRecipeComponent } from './features/create-recipe/create-recipe.component';
import { LoginComponent } from './features/auth/login/login.component';
import { RegisterComponent } from './features/auth/register/register.component';
import { ForgotPasswordComponent } from './features/auth/forgot-password/forgot-password.component';
import { UserDashboardComponent } from './features/user-dashboard/user-dashboard.component';
import { AdminDashboardComponent } from './features/admin-dashboard/admin-dashboard.component';
import { CreatorDashboardComponent } from './features/creator-dashboard/creator-dashboard.component';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { CreatorDraftsComponent } from './features/creator-drafts/creator-drafts.component';
import { AdminUsersComponent } from './features/admin-users/admin-users.component';
import { AdminRecipesComponent } from './features/admin-recipes/admin-recipes.component';
import { AdminCommentsComponent } from './features/admin-comments/admin-comments.component';
import { MealPlannerComponent } from './features/meal-planner/meal-planner.component';
import { ShoppingListComponent } from './features/shopping-list/shopping-list.component';

export const routes: Routes = [
    {
        path: '',
        component: HomeComponent
    },
    {
        path: 'profile',
        component: ProfileComponent
    },
    {
        path: 'recipes',
        component: FullrecipeComponent
    },
    {
        path: 'bookmarks',
        component: BookmarksComponent
    },
    {
        path: 'recipes/:id',
        component: RecipeDetailsComponent
    },
    {
        path: 'create-recipe',
        component: CreateRecipeComponent,
        canActivate: [authGuard, roleGuard],
        data: {
            roles: ['RECIPE_CREATOR', 'ADMIN']
        }
    },
    {
        path: 'login',
        component: LoginComponent
    },
    {
        path: 'register',
        component: RegisterComponent
    },
    {
        path: 'forgot-password',
        component: ForgotPasswordComponent
    },
    {
        path: 'user/dashboard',
        component: UserDashboardComponent,
        canActivate: [authGuard, roleGuard],
        data: {
            roles: ['USER']
        }
    },
    {
        path: 'creator/dashboard',
        component: CreatorDashboardComponent,
        canActivate: [authGuard, roleGuard],
        data: {
            roles: ['RECIPE_CREATOR']
        }
    },
    {
        path: 'admin/dashboard',
        component: AdminDashboardComponent,
        canActivate: [authGuard, roleGuard],
        data: {
            roles: ['ADMIN']
        }
    },
    {
        path: 'edit-recipe/:id',
        component: CreateRecipeComponent,
        canActivate: [authGuard, roleGuard],
        data: {
            roles: ['RECIPE_CREATOR']
        }
    },
        {
        path: 'creator/drafts',
        component: CreatorDraftsComponent,
        canActivate: [authGuard, roleGuard],
        data: {
            roles: ['RECIPE_CREATOR']
        }
    },
    {
        path: 'admin/users',
        component: AdminUsersComponent,
        canActivate: [authGuard, roleGuard],
        data: { roles: ['ADMIN'] }
    },
    {
        path: 'admin/recipes',
        component: AdminRecipesComponent,
        canActivate: [authGuard, roleGuard],
        data: { roles: ['ADMIN'] }
    },
    {
        path: 'admin/comments',
        component: AdminCommentsComponent,
        canActivate: [authGuard, roleGuard],
        data: { roles: ['ADMIN'] }
    },
    {
        path: 'meal-planner',
        component: MealPlannerComponent,
        canActivate: [authGuard]
    },
    {
        path: 'shopping-list',
        component: ShoppingListComponent,
        canActivate: [authGuard]
    },
    {
        path: '**',
        redirectTo: ''
    }
];
