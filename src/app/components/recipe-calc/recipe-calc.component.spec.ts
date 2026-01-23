import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RecipeCalcComponent } from './recipe-calc.component';

describe('RecipeCalcComponent', () => {
  let component: RecipeCalcComponent;
  let fixture: ComponentFixture<RecipeCalcComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [RecipeCalcComponent]
    });
    fixture = TestBed.createComponent(RecipeCalcComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
