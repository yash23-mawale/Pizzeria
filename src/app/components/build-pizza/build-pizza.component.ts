import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Ingredient } from '../../models/ingredient';
import { PizzaService } from '../../services/pizza.service';
import { CartService } from '../../services/cart.service';
import { SharedService } from '../../shared/services/shared.service';

@Component({
  selector: 'app-build-pizza',
  templateUrl: './build-pizza.component.html',
  styleUrls: ['./build-pizza.component.css']
})
export class BuildPizzaComponent implements OnInit, OnDestroy {

  selectedPizza: any = null;
  ingredients: Ingredient[] = [];
  ingredientsCost: number = 0;
  totalPrice: number = 0;

  constructor(
    private pizzaService: PizzaService,
    private cartService: CartService,
    private sharedService: SharedService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.selectedPizza = this.cartService.getCustomizingPizza();

    this.pizzaService.getIngredients().subscribe(data => {
      const preselectedIds = (this.selectedPizza?.customIngredients || []).map((ci: any) => ci.id);
      this.ingredients = data.map(item => ({
        ...item,
        selected: preselectedIds.includes(item.id)
      }));
      this.calculateTotal();
    });
  }

  ngOnDestroy(): void {
    this.selectedPizza = null;
    this.cartService.clearCustomizingPizza();
  }

  onIngredientToggle(ingredient: Ingredient): void {
    ingredient.selected = !ingredient.selected;
    this.calculateTotal();
  }

  calculateTotal(): void {
    this.ingredientsCost = this.ingredients
      .filter(i => i.selected)
      .reduce((sum, i) => sum + Number(i.price), 0);

    const basePizzaPrice = this.selectedPizza ? Number(this.selectedPizza.price) : 0;
    this.totalPrice = basePizzaPrice + this.ingredientsCost;
  }

  getSelectedIngredients(): Ingredient[] {
    return this.ingredients.filter(i => i.selected);
  }

  buildPizza(): void {
    if (!this.selectedPizza) {
      this.sharedService.ShowErrorMessage('Please select a pizza for customization!');
      return;
    }

    const selected = this.getSelectedIngredients();
    if (selected.length === 0) {
      this.sharedService.ShowErrorMessage('Please select at least one ingredient to build your pizza!');
      return;
    }

    const customIngs = selected.map(i => ({
      id: i.id,
      tname: i.tname,
      price: Number(i.price)
    }));

    this.cartService.addOrUpdateCustomizedPizza(this.selectedPizza, customIngs);

    this.sharedService.ShowSuccessMessage('Build pizza added to cart!');
    setTimeout(() => {
      this.router.navigate(['/cart']);
    }, 800);
  }

  onImageError(event: any): void {
    event.target.src = 'assets/images/PizzeriaLogo.png';
  }
}
