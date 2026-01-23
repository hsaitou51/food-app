import { Component, OnInit } from '@angular/core';
import { ALLERGEN_LIST, EIGHT_MAJOR_ALLERGENS, FOOD_CATEGORIES } from '../../models/food-item.model';

@Component({
  selector: 'app-recipe-calc',
  templateUrl: './recipe-calc.component.html',
  styleUrls: ['./recipe-calc.component.scss']
})
export class RecipeCalcComponent implements OnInit {
  masterIngredients: any[] = [];
  recipeRows: any[] = [];
  categories = FOOD_CATEGORIES;
  allergenOrder = ALLERGEN_LIST;
  majorAllergens = EIGHT_MAJOR_ALLERGENS;
  
  // フィルタ用
  filterMain: string = '';
  filterSub: string = '';
  filteredSubCats: string[] = [];
  
  // レシピ基本情報
  recipeCode: string = '';
  recipeName: string = '';
  yieldAmount: number = 0;
  yieldUnit: string = 'g';

  // 合計・計算用
  totals = { weight: 0, cost: 0, calories: 0, protein: 0, fat: 0, carbohydrates: 0, salt: 0 };
  unitCost: number = 0;
  kgPrice: number = 0;
  
  // ラベル・アレルギー・添加物
  containedAllergens: string[] = [];
  containedAdditives: string[] = [];
  combinedLabel: string = '';

  constructor() { }

  ngOnInit(): void {
    this.loadMasterData();
  }

  loadMasterData() {
    const savedData = localStorage.getItem('my_ingredients');
    if (savedData) {
      this.masterIngredients = JSON.parse(savedData);
    }
  }

  // カテゴリフィルタ変更時
  onFilterMainChange() {
    const cat = this.categories.find(c => c.main === this.filterMain);
    this.filteredSubCats = cat ? cat.sub : [];
    this.filterSub = '';
  }

  // HTMLのプルダウンに表示するリスト（カテゴリでフィルタリング）
  getAvailableIngredients() {
    return this.masterIngredients.filter(ing => {
      const matchMain = this.filterMain ? ing.mainCategory === this.filterMain : true;
      const matchSub = this.filterSub ? ing.subCategory === this.filterSub : true;
      return matchMain && matchSub;
    });
  }

  // アレルギー判定用
  isMajorAllergen(a: string): boolean {
    return this.majorAllergens.includes(a);
  }

  // 行追加
  addRow() {
    this.recipeRows.push({
      selectedIngredient: null,
      amount: 0,
      cost: 0,
      nutrition: { calories: 0, protein: 0, fat: 0, carbohydrates: 0, salt: 0 }
    });
  }

  // 行削除（エラー解消箇所）
  removeRow(index: number) {
    this.recipeRows.splice(index, 1);
    this.updateTotals();
  }

  // 行ごとの原価・栄養価計算
  calculate(row: any) {
    if (row.selectedIngredient && row.amount) {
      const ing = row.selectedIngredient;
      const pricePerGram = ing.unitPrice / (ing.netContent || 1000);
      // 歩留まりを考慮した原価
      row.cost = Math.round(pricePerGram * row.amount * (100 / (ing.yieldRate || 100)));
      
      // 100gあたりの栄養価から算出
      const ratio = row.amount / 100;
      row.nutrition = {
        calories: Math.round((ing.nutrition?.calories || 0) * ratio),
        protein: Number(((ing.nutrition?.protein || 0) * ratio).toFixed(2)),
        fat: Number(((ing.nutrition?.fat || 0) * ratio).toFixed(2)),
        carbohydrates: Number(((ing.nutrition?.carbohydrates || 0) * ratio).toFixed(2)),
        salt: Number(((ing.nutrition?.salt || 0) * ratio).toFixed(2))
      };
    } else {
      row.cost = 0;
      row.nutrition = { calories: 0, protein: 0, fat: 0, carbohydrates: 0, salt: 0 };
    }
    this.updateTotals();
  }

  // 全体合計の更新
  updateTotals() {
    this.totals = { weight: 0, cost: 0, calories: 0, protein: 0, fat: 0, carbohydrates: 0, salt: 0 };
    const allergensSet = new Set<string>();
    const additivesSet = new Set<string>();
    const labelParts: string[] = [];

    this.recipeRows.forEach(row => {
      if (row.selectedIngredient) {
        const ing = row.selectedIngredient;
        this.totals.weight += (row.amount || 0);
        this.totals.cost += (row.cost || 0);
        this.totals.calories += (row.nutrition?.calories || 0);
        this.totals.protein += (row.nutrition?.protein || 0);
        this.totals.fat += (row.nutrition?.fat || 0);
        this.totals.carbohydrates += (row.nutrition?.carbohydrates || 0);
        this.totals.salt += (row.nutrition?.salt || 0);

        // アレルギー・添加物・ラベルの収集
        ing.selectedAllergens?.forEach((a: string) => allergensSet.add(a));
        if (ing.additives) {
          ing.additives.split(/[,、\s]+/).forEach((s: string) => {
            if(s.trim()) additivesSet.add(s.trim());
          });
        }
        let part = ing.name;
        if (ing.labelDetails) part += `(${ing.labelDetails})`;
        labelParts.push(part);
      }
    });

    this.containedAllergens = this.allergenOrder.filter(a => allergensSet.has(a));
    this.containedAdditives = Array.from(additivesSet).sort();
    this.combinedLabel = labelParts.join('、');

    this.calculateYield(); // 仕上がり単価の再計算
  }

  // 仕上がり量に基づく単価計算（エラー解消箇所）
  calculateYield() {
    if (this.yieldAmount > 0) {
      this.unitCost = Math.round(this.totals.cost / this.yieldAmount);
      
      if (this.yieldUnit === 'g') {
        this.kgPrice = Math.round((this.totals.cost / this.yieldAmount) * 1000);
      } else if (this.yieldUnit === 'kg') {
        this.kgPrice = Math.round(this.totals.cost / this.yieldAmount);
      } else {
        // 個・皿などの場合は投入総重量から1kg単価を算出
        this.kgPrice = this.totals.weight > 0 ? Math.round((this.totals.cost / this.totals.weight) * 1000) : 0;
      }
    } else {
      this.unitCost = 0;
      this.kgPrice = this.totals.weight > 0 ? Math.round((this.totals.cost / this.totals.weight) * 1000) : 0;
    }
  }

  // マスター登録
  registerToMaster() {
    if (!this.recipeCode || !this.recipeName || this.totals.weight === 0) {
      alert('情報を入力してください。');
      return;
    }

    const weightRatio = 100 / this.totals.weight;
    const newIngredient = {
      code: this.recipeCode,
      mainCategory: 'その他',
      subCategory: '仕込品',
      name: `【仕込】${this.recipeName}`,
      labelDetails: this.combinedLabel,
      unitPrice: this.kgPrice,
      unit: 'kg',
      netContent: 1000,
      yieldRate: 100,
      additives: this.containedAdditives.join(', '),
      nutrition: {
        calories: Math.round(this.totals.calories * weightRatio),
        protein: Number((this.totals.protein * weightRatio).toFixed(2)),
        fat: Number((this.totals.fat * weightRatio).toFixed(2)),
        carbohydrates: Number((this.totals.carbohydrates * weightRatio).toFixed(2)),
        salt: Number((this.totals.salt * weightRatio).toFixed(2))
      },
      selectedAllergens: this.containedAllergens
    };

    const savedData = localStorage.getItem('my_ingredients');
    let currentMaster = savedData ? JSON.parse(savedData) : [];
    currentMaster.push(newIngredient);
    localStorage.setItem('my_ingredients', JSON.stringify(currentMaster));

    alert(`${this.recipeName} をマスターに登録しました。`);
    this.loadMasterData();
    this.recipeCode = ''; this.recipeName = ''; this.recipeRows = []; this.yieldAmount = 0;
    this.updateTotals();
  }
}