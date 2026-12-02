import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { FooterComponent } from '../../shared/components/footer/footer.component';
import { RecipeCardComponent } from '../../shared/components/recipe-card/recipe-card.component';
import { RecipeService } from '../../core/services/recipe.service';
import { Recipe } from '../../shared/models/recipe.model';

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
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, NavbarComponent, FooterComponent, RecipeCardComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit {

  featuredRecipes: Recipe[] = [];

  constructor(private recipeService: RecipeService) {}

  ngOnInit(): void {
    this.featuredRecipes = this.recipeService.getRecipes();
  }
  searchQuery: string = '';

  searchRecipes() {
    const query = this.searchQuery.trim();

    if (!query) {
      return;
    }

    console.log('Searching for:', query);

    // Later, you can filter recipes or call your backend API.
  }

  // featuredRecipes: Recipe[] = [
  //   {
  //     id: 1,
  //     name: 'Creamy Garlic Pasta',
  //     image: 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601',
  //     category: 'Italian',
  //     cookingTime: 25,
  //     difficulty: 'Easy',
  //     rating: 4.8
  //   },
  //   {
  //     id: 2,
  //     name: 'Fresh Garden Salad',
  //     image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd',
  //     category: 'Healthy',
  //     cookingTime: 15,
  //     difficulty: 'Easy',
  //     rating: 4.7
  //   },
  //   {
  //     id: 3,
  //     name: 'Delicious Pancakes',
  //     image: 'https://images.unsplash.com/photo-1528207776546-365bb710ee93',
  //     category: 'Breakfast',
  //     cookingTime: 20,
  //     difficulty: 'Easy',
  //     rating: 4.9
  //   }
  // ];

}
