import { Component, OnInit } from '@angular/core';
import { Ingredient } from '../../models/ingredient';
import { PizzaService } from '../../services/pizza.service';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-build-pizza',
  templateUrl: './build-pizza.component.html',
  styleUrls: ['./build-pizza.component.css']
})
export class BuildPizzaComponent implements OnInit {

  ingredients: Ingredient[] = [];
  totalPrice: number = 0;
  alertMessage: string = '';
  errorMessage: string = '';

  constructor(
    private pizzaService: PizzaService,
    private cartService: CartService
  ) {}

  ngOnInit(): void {
    this.pizzaService.getIngredients().subscribe(data => {
      this.ingredients = data.map(item => ({
        ...item,
        selected: false
      }));
      this.calculateTotal();
    });
  }

  onIngredientToggle(ingredient: Ingredient): void {
    ingredient.selected = !ingredient.selected;
    this.calculateTotal();
  }

  calculateTotal(): void {
    this.totalPrice = this.ingredients
      .filter(i => i.selected)
      .reduce((sum, i) => sum + Number(i.price), 0);
  }

  getSelectedIngredients(): Ingredient[] {
    return this.ingredients.filter(i => i.selected);
  }

  buildPizza(): void {
    const selected = this.getSelectedIngredients();
    if (selected.length === 0) {
      this.errorMessage = 'Please select at least one ingredient to add!';
      setTimeout(() => {
        this.errorMessage = '';
      }, 3000);
      return;
    }

    selected.forEach(ingredient => {
      this.cartService.addToCart({
        id: 'ing-' + ingredient.id,
        name: ingredient.tname,
        price: Number(ingredient.price),
        quantity: 1,
        image: ingredient.image,
        type: 'custom',
        isCustom: true
      });
    });

    this.alertMessage = 'Ingredients added to Cart!';
    setTimeout(() => {
      this.alertMessage = '';
    }, 2500);

    // Reset selection
    this.ingredients.forEach(i => (i.selected = false));
    this.calculateTotal();
  }

  onImageError(event: any): void {
    event.target.src = 'assets/images/PizzeriaLogo.png';
  }
}
