
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router, ActivatedRoute } from '@angular/router';

import { Recipe } from '../../shared/models/recipe.model';
import { RecipeService } from '../../core/services/recipe.service';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';

interface RecipeIngredient {
  name: string;
  quantity: string;
}

@Component({
  selector: 'app-create-recipe',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, NavbarComponent],
  templateUrl: './create-recipe.component.html',
  styleUrl: './create-recipe.component.scss'
})
export class CreateRecipeComponent implements OnInit {

  constructor(
    private recipeService: RecipeService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  existingImage = '';

  editMode = false;
  recipeId: string | null = null;
  currentStatus: 'Draft' | 'Published' = 'Published';

  isSubmitting = false;
  isLoading = false;

  recipe = {
    name: '',
    description: '',
    category: '',
    cuisine: '',
    difficulty: 'easy',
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
    'Breakfast', 'Lunch', 'Dinner',
    'Snacks', 'Desserts', 'Beverages'
  ];

  cuisines = [
    'Indian', 'Italian', 'Chinese', 'Mexican',
    'Japanese', 'Thai', 'American', 'Other'
  ];

  dietaryOptions = [
    'Vegetarian', 'Vegan', 'Gluten-free',
    'Dairy-free', 'Low-carb', 'High-protein',
    'Non-vegetarian'
  ];

  ingredients: RecipeIngredient[] = [
    { name: '', quantity: '' }
  ];

  instructions: string[] = [''];

  imagePreview: string | null = null;
  selectedImage: File | null = null;

  // Checks whether the page is creating a new recipe or editing an existing one.
  ngOnInit(): void {
    this.recipeId = this.route.snapshot.paramMap.get('id');
    this.editMode = !!this.recipeId;

    if (this.recipeId) {
      this.loadRecipeForEditing(this.recipeId);
    }
  }

  trackByIndex(index: number): number {
    return index;
  }

  // Loads the selected recipe and fills the form with its existing data.
  loadRecipeForEditing(id: string): void {
    this.isLoading = true;

    this.recipeService.fetchRecipeById(id).subscribe({
      next: (response) => {
        const data = response.recipe ?? response;

        this.recipe = {
          name: data.name ?? '',
          description: data.description ?? '',
          category: data.category ?? '',
          cuisine: data.cuisine ?? '',
          difficulty: data.difficulty ?? 'easy',
          preparationTime: data.preparationTime ?? 0,
          cookingTime: data.cookingTime ?? 0,
          servings: data.servings ?? 1,
          dietaryTags: [...(data.dietaryTags ?? [])],
          calories: data.nutrition?.calories ?? 0,
          protein: data.nutrition?.protein ?? 0,
          fat: data.nutrition?.fat ?? 0,
          carbohydrates: data.nutrition?.carbohydrates ?? 0
        };

        this.ingredients = data.ingredients?.length
          ? data.ingredients.map((item: RecipeIngredient) => ({
              name: item.name,
              quantity: item.quantity
            }))
          : [{ name: '', quantity: '' }];

        this.instructions = data.instructions?.length
          ? [...data.instructions]
          : [''];

        this.existingImage = data.image || '';
        this.imagePreview = this.existingImage || null;
        this.currentStatus = data.status === 'Draft'
          ? 'Draft'
          : 'Published';

        this.isLoading = false;
      },

      error: (error) => {
        console.error('Unable to load recipe:', error);
        this.isLoading = false;
        alert(error.error?.message || 'Unable to load this recipe.');
        this.router.navigate(['/creator/dashboard']);
      }
    });
  }

  // Validates the selected image and generates a preview before uploading.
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

  // Removes the selected image or clears the existing image.
  removeImage(): void {
    this.selectedImage = null;
    this.imagePreview = null;
    this.existingImage = '';
  }

  addIngredient(): void {
    this.ingredients.push({ name: '', quantity: '' });
  }

  removeIngredient(index: number): void {
    if (this.ingredients.length > 1) {
      this.ingredients.splice(index, 1);
    }
  }

  addInstruction(): void {
    this.instructions.push('');
  }

  removeInstruction(index: number): void {
    if (this.instructions.length > 1) {
      this.instructions.splice(index, 1);
    }
  }

  // Adds or removes a dietary tag from the selected options.
  toggleDietaryTag(tag: string): void {
    const index = this.recipe.dietaryTags.indexOf(tag);

    if (index > -1) {
      this.recipe.dietaryTags.splice(index, 1);
    } else {
      this.recipe.dietaryTags.push(tag);
    }
  }

  // Save changes without changing the current publication status.
  saveChanges(): void {
    this.submitRecipe(this.currentStatus);
  }

  // Validates the form, prepares recipe data, and handles image uploading.
  submitRecipe(status: 'Draft' | 'Published'): void {

    const validIngredients = this.ingredients.filter(
      ingredient => ingredient.name.trim() && ingredient.quantity.trim()
    );

    const validInstructions = this.instructions
      .filter(instruction => instruction.trim());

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

    if (this.isSubmitting) return;

    const recipeData: Partial<Recipe> = {
      name: this.recipe.name.trim(),
      image: this.existingImage || 'assets/images/img1.jpg',
      category: this.recipe.category,
      cookingTime: Number(this.recipe.cookingTime),
      preparationTime: Number(this.recipe.preparationTime),
      difficulty: this.recipe.difficulty as 'easy' | 'medium' | 'hard',
      description: this.recipe.description.trim(),
      servings: Number(this.recipe.servings),
      ingredients: validIngredients,
      instructions: validInstructions,
      nutrition: {
        calories: Number(this.recipe.calories),
        protein: Number(this.recipe.protein),
        carbohydrates: Number(this.recipe.carbohydrates),
        fat: Number(this.recipe.fat)
      },
      cuisine: this.recipe.cuisine,
      dietaryTags: this.recipe.dietaryTags,
      status
    };

    this.isSubmitting = true;

    // Upload image first if a new image was selected
    if (this.selectedImage) {

      this.recipeService.uploadRecipeImage(this.selectedImage).subscribe({
        next: (uploadResponse) => {

          recipeData.image = uploadResponse.imageUrl;

          // Save recipe after successful image upload
          this.saveRecipeData(recipeData, status);

        },
        error: (error) => {

          this.isSubmitting = false;

          console.error('Image upload error:', error);

          alert(
            error.error?.message ||
            'Unable to upload recipe image. Please try again.'
          );
        }
      });

    } else {

      // No new image selected, keep existing image
      this.saveRecipeData(recipeData, status);

    }
  }


  private saveRecipeData(
    recipeData: Partial<Recipe>,
    status: 'Draft' | 'Published'
  ): void {

    const request = this.editMode && this.recipeId
      ? this.recipeService.updateRecipeApi(this.recipeId, recipeData)
      : this.recipeService.createRecipeApi(recipeData);

    request.subscribe({
      next: (response) => {

        this.isSubmitting = false;

        alert(
          response.message ||
          (this.editMode
            ? 'Recipe updated successfully!'
            : 'Recipe saved successfully!')
        );

        if (status === 'Draft') {
          this.router.navigate(['/creator/drafts']);
        } else {
          this.router.navigate(['/creator/dashboard']);
        }

      },

      error: (error) => {

        this.isSubmitting = false;

        console.error('Recipe save error:', error);

        alert(
          error.error?.message ||
          'Unable to save recipe. Please try again.'
        );

      }
    });
  }

}
