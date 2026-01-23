import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, FormControl, Validators } from '@angular/forms';
import { ALLERGEN_LIST, EIGHT_MAJOR_ALLERGENS, FOOD_CATEGORIES } from '../../models/food-item.model';

@Component({
  selector: 'app-ingredient-form',
  templateUrl: './ingredient-form.component.html',
  styleUrls: ['./ingredient-form.component.scss']
})
export class IngredientFormComponent implements OnInit {
  ingredientForm!: FormGroup;
  allergens = ALLERGEN_LIST;
  majorAllergens = EIGHT_MAJOR_ALLERGENS;
  categories = FOOD_CATEGORIES;
  subCategories: string[] = [];
  ingredientList: any[] = [];
  searchTerm: string = '';

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.initForm();
    this.loadList();
  }

  initForm() {
    this.ingredientForm = this.fb.group({
      code: ['', Validators.required],
      mainCategory: ['', Validators.required],
      subCategory: ['', Validators.required],
      name: ['', Validators.required],
      isFavorite: [false],
      labelDetails: [''],
      unitPrice: [0, [Validators.required, Validators.min(0)]],
      unit: ['kg'],
      netContent: [1000, [Validators.required, Validators.min(0.001)]],
      yieldRate: [100],
      additives: [''],
      nutrition: this.fb.group({
        calories: [0], protein: [0], fat: [0], carbohydrates: [0], salt: [0]
      }),
      selectedAllergens: this.fb.array([])
    });
  }

  onMainCategoryChange() {
    const main = this.ingredientForm.get('mainCategory')?.value;
    const cat = this.categories.find(c => c.main === main);
    this.subCategories = cat ? cat.sub : [];
    this.ingredientForm.get('subCategory')?.setValue('');
  }

  get filteredList() {
    return this.ingredientList.filter(item => 
      item.name.includes(this.searchTerm) || item.code.includes(this.searchTerm)
    ).sort((a, b) => (b.isFavorite ? 1 : 0) - (a.isFavorite ? 1 : 0));
  }

  isMajorAllergen(a: string): boolean { return this.majorAllergens.includes(a); }

  loadList() {
    const savedData = localStorage.getItem('my_ingredients');
    if (savedData) this.ingredientList = JSON.parse(savedData);
  }

  onAllergenChange(event: any) {
    const selectedAllergens = this.ingredientForm.get('selectedAllergens') as FormArray;
    if (event.target.checked) {
      selectedAllergens.push(new FormControl(event.target.value));
    } else {
      const index = selectedAllergens.controls.findIndex(x => x.value === event.target.value);
      if (index !== -1) selectedAllergens.removeAt(index);
    }
  }

  onSubmit() {
    if (this.ingredientForm.valid) {
      this.ingredientList.push(this.ingredientForm.value);
      localStorage.setItem('my_ingredients', JSON.stringify(this.ingredientList));
      this.ingredientForm.reset({
        unit: 'kg', netContent: 1000, yieldRate: 100, isFavorite: false,
        nutrition: { calories: 0, protein: 0, fat: 0, carbohydrates: 0, salt: 0 },
        selectedAllergens: []
      });
      const control = <FormArray>this.ingredientForm.get('selectedAllergens');
      while (control.length !== 0) { control.removeAt(0); }
    }
  }

  deleteIngredient(index: number) {
    if (confirm('削除しますか？')) {
      this.ingredientList.splice(index, 1);
      localStorage.setItem('my_ingredients', JSON.stringify(this.ingredientList));
    }
  }
}