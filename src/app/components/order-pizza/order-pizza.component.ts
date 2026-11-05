import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Pizza } from '../../models/pizza';
import { CartItem } from '../../models/cart-item';
import { PizzaService } from '../../services/pizza.service';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-order-pizza',
  templateUrl: './order-pizza.component.html',
  styleUrls: ['./order-pizza.component.css']
})
export class OrderPizzaComponent implements OnInit {

  pizzas: Pizza[] = [];
  cartItems: CartItem[] = [];
  alertMessage: string = '';
  alertType: 'success' | 'warning' = 'success';

  constructor(
    private pizzaService: PizzaService,
    private cartService: CartService,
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

  customizePizza(pizza: Pizza): void {
    this.cartService.setCustomizingPizza(pizza);
    this.router.navigate(['/build-pizza']);
  }

  addToCart(pizza: Pizza): void {
    if (this.isPizzaInCart(pizza.id)) {
      this.alertMessage = `${pizza.name} is already in the cart!`;
      this.alertType = 'warning';
      setTimeout(() => {
        this.alertMessage = '';
      }, 2500);
      return;
    }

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

    this.alertMessage = `${pizza.name} added to cart!`;
    this.alertType = 'success';
    setTimeout(() => {
      this.alertMessage = '';
    }, 2500);
  }

  onImageError(event: any): void {
    event.target.src = 'assets/images/PizzeriaLogo.png';
  }
}
