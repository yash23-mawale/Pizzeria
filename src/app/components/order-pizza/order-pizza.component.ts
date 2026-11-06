import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Pizza } from '../../models/pizza';
import { CartItem } from '../../models/cart-item';
import { PizzaService } from '../../services/pizza.service';
import { CartService } from '../../services/cart.service';
import { SharedService } from '../../shared/services/shared.service';

@Component({
  selector: 'app-order-pizza',
  templateUrl: './order-pizza.component.html',
  styleUrls: ['./order-pizza.component.css']
})
export class OrderPizzaComponent implements OnInit {

  pizzas: Pizza[] = [];
  cartItems: CartItem[] = [];
  addedPizzaIds: Set<string | number> = new Set();

  constructor(
    private pizzaService: PizzaService,
    private cartService: CartService,
    private sharedService: SharedService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.pizzaService.getPizzas().subscribe(data => {
      this.pizzas = data;
    });

    this.cartService.cartItems$.subscribe(items => {
      this.cartItems = items;
    });
  }

  isPizzaInCart(pizzaId: string | number): boolean {
    return this.cartItems.some(item => item.id === pizzaId);
  }

  isTemporarilyAdded(pizzaId: string | number): boolean {
    return this.addedPizzaIds.has(pizzaId);
  }

  customizePizza(pizza: Pizza): void {
    this.cartService.setCustomizingPizza(pizza);
    this.router.navigate(['/build-pizza']);
  }

  addToCart(pizza: Pizza): void {
    this.cartService.addToCart({
      id: pizza.id,
      name: pizza.name,
      price: Number(pizza.price),
      quantity: 1,
      image: pizza.image,
      type: pizza.type,
      ingredients: pizza.ingredients,
      isCustom: false
    });

    this.sharedService.ShowSuccessMessage(`${pizza.name} added to cart!`);

    // Temporarily show gray "Added" state for 2 seconds
    this.addedPizzaIds.add(pizza.id);
    setTimeout(() => {
      this.addedPizzaIds.delete(pizza.id);
    }, 2000);
  }

  onImageError(event: any): void {
    event.target.src = 'assets/images/PizzeriaLogo.png';
  }
}
