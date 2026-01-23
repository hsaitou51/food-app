import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AppRoutingModule } from './app-routing.module'; // ★追加

import { AppComponent } from './app.component';
import { IngredientFormComponent } from './components/ingredient-form/ingredient-form.component';
import { RecipeCalcComponent } from './components/recipe-calc/recipe-calc.component';

@NgModule({
  declarations: [
    AppComponent,
    IngredientFormComponent,
    RecipeCalcComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule, // ★ここに忘れず追加
    FormsModule,
    ReactiveFormsModule
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }