import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { IngredientFormComponent } from './components/ingredient-form/ingredient-form.component';
import { RecipeCalcComponent } from './components/recipe-calc/recipe-calc.component';

const routes: Routes = [
  { path: '', redirectTo: '/recipe', pathMatch: 'full' },
  { path: 'ingredients', component: IngredientFormComponent },
  { path: 'recipe', component: RecipeCalcComponent },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }