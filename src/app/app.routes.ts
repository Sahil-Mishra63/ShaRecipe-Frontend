import { Routes } from '@angular/router';
import { HomeComponent } from './features/home/home.component';
import { ProfileComponent } from './features/profile/profile.component';
import { FullrecipeComponent } from './features/fullrecipe/fullrecipe.component';
import { BookmarksComponent } from './features/bookmarks/bookmarks.component';
import { RecipeDetailsComponent } from './features/recipe-details/recipe-details.component';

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
        path: '**',
        redirectTo: ''
    }
];
