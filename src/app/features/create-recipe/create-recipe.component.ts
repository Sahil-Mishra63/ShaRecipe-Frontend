import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { Recipe,Ingredient } from '../../shared/models/recipe.model';
import { RecipeService } from '../../core/services/recipe.service';

interface RecipeIngredient{
  name: string;
  quantity: string;
}

@Component({
  selector: 'app-create-recipe',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './create-recipe.component.html',
  styleUrl: './create-recipe.component.scss'
})
export class CreateRecipeComponent {

  constructor(private recipeService: RecipeService, private router: Router){}

  //recipe information
  recipe = {
    name: '',
    description: '',
    category: '',
    cuisine: '',
    difficulty: '',
    preparationTime: 0,
    cookingTime: 0,
    servings: 1,
    dietaryTags: [] as string[],
    calories: 0,
    protein: 0,
    fat: 0,
    carbohydrates: 0
  };

  categories = [
    'Breakfast',
    'Lunch',
    'Dinner',
    'Snacks',
    'Desserts',
    'Beverages'
  ];

  cuisines = [
    'Indian',
    'Italian',
    'Chinese',
    'Mexican',
    'Japanese',
    'Thai',
    'American',
    'Other'
  ];

  dietaryOptions = [
    'Vegetarian',
    'Vegan',
    'Gluten-free',
    'Dairy-free',
    'Low-carb',
    'High-protein',
    'Non-vegetarian'
  ];

  ingredients: RecipeIngredient[] = [
    {name: '', quantity: ''}
  ];

  instructions: string[] = [''];

  imagePreview: string | null = null;
  selectedImage: File | null = null;

  onImageSelected(event: Event): void {
      const input = event.target as HTMLInputElement;
      const file = input.files?.[0];

      if (!file) return;

      const allowedExtensions = ['jpg', 'jpeg', 'png', 'webp', 'gif'];
      const extension = file.name.split('.').pop()?.toLowerCase() ?? '';

      const validMimeType = file.type.startsWith('image/');
      const validExtension = allowedExtensions.includes(extension);

      if (!validMimeType && !validExtension) {
        alert('Please select a valid image (JPG, PNG, WEBP or GIF).');
        input.value = '';
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        alert('Image size should be less than 5MB.');
        input.value = '';
        return;
      }

      this.selectedImage = file;

      const reader = new FileReader();

      reader.onload = () => {
        this.imagePreview = reader.result as string;
      };

      reader.onerror = () => {
        alert('Unable to read this image. Please try another one.');
        this.selectedImage = null;
        this.imagePreview = null;
        input.value = '';
      };

      reader.readAsDataURL(file);
    }

  //remove image
  removeImage(): void{
    this.selectedImage = null;
    this.imagePreview = null;
  }

  addIngredient(): void{
    this.ingredients.push({
      name: '',
      quantity: ''
    });
  }

  removeIngredient(index: number): void{
    if(this.ingredients.length > 1){
      this.ingredients.splice(index, 1);
    }
  }

  addInstruction(): void{
    this.instructions.push('');
  }

  removeInstruction(index: number): void{
    if(this.instructions.length > 1){
      this.instructions.splice(index,1);
    }
  }

  toggleDietaryTag(tag: string): void {
    const index = this.recipe.dietaryTags.indexOf(tag);

    if(index > -1){
      this.recipe.dietaryTags.splice(index,1);
    }else{
      this.recipe.dietaryTags.push(tag);
    }
  }

  submitRecipe(status: 'Draft' | 'Published'): void {

    const validIngredients = this.ingredients.filter(
      ingredient => ingredient.name.trim() && ingredient.quantity.trim()
    );

    const validInstructions = this.instructions.filter(
      instruction => instruction.trim()
    );

    if (!this.recipe.name.trim()) {
      alert('Please enter a recipe name.');
      return;
    }

    if (!this.recipe.category) {
      alert('Please select a recipe category.');
      return;
    }

    if (validIngredients.length === 0) {
      alert('Please add at least one ingredient.');
      return;
    }

    if (validInstructions.length === 0) {
      alert('Please add at least one cooking instruction.');
      return;
    }

    const recipeData: Recipe = {
      id: Date.now(),
      name: this.recipe.name,
      image: this.imagePreview || 'assets/images/img1.jpg',
      category: this.recipe.category,
      cookingTime: this.recipe.cookingTime,
      preparationTime: this.recipe.preparationTime,
      difficulty: (this.recipe.difficulty || 'easy') as 'easy' | 'medium' | 'hard',
      rating: 0,
      description: this.recipe.description,
      servings: this.recipe.servings,
      ingredients: validIngredients,
      instructions: validInstructions,
      nutrition: {
        calories: this.recipe.calories,
        protein: this.recipe.protein,
        carbohydrates: this.recipe.carbohydrates,
        fat: this.recipe.fat
      },
      cuisine: this.recipe.cuisine,
      dietaryTags: this.recipe.dietaryTags,
      status
    };

    if (status === 'Published') {
      this.recipeService.addRecipe(recipeData);

      alert('Your recipe has been published!');
      this.router.navigate(['/recipes']);
    } else {
      alert('Your recipe has been saved as a draft!');

      console.log('Draft Recipe:', recipeData);
    }

  }

}
