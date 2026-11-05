import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Ingredient } from '../../models/ingredient';
import { PizzaService } from '../../services/pizza.service';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-build-pizza',
  templateUrl: './build-pizza.component.html',
  styleUrls: ['./build-pizza.component.css']
})
export class BuildPizzaComponent implements OnInit {

  selectedPizza: any = null;
  ingredients: Ingredient[] = [];
  ingredientsCost: number = 0;
  totalPrice: number = 0;
  alertMessage: string = '';
  errorMessage: string = '';

  constructor(
    private pizzaService: PizzaService,
    private cartService: CartService,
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
      this.errorMessage = 'Please select a pizza for customization!';
      setTimeout(() => {
        this.errorMessage = '';
      }, 3000);
      return;
    }

    const selected = this.getSelectedIngredients();
    const customIngs = selected.map(i => ({
      id: i.id,
      tname: i.tname,
      price: Number(i.price)
    }));

    this.cartService.addOrUpdateCustomizedPizza(this.selectedPizza, customIngs);

    this.alertMessage = 'Build pizza added to cart!';
    setTimeout(() => {
      this.alertMessage = '';
      this.cartService.clearCustomizingPizza();
      this.router.navigate(['/cart']);
    }, 500);
  }

  onImageError(event: any): void {
    event.target.src = 'assets/images/PizzeriaLogo.png';
  }
}
