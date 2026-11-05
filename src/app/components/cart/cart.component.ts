import { Component, OnInit } from '@angular/core';
import { CartItem } from '../../models/cart-item';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-cart',
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.css']
})
export class CartComponent implements OnInit {

  cartItems: CartItem[] = [];
  showIngredientsDropdown: boolean = false;
  paymentSuccess: boolean = false;

  constructor(private cartService: CartService) {}

  ngOnInit(): void {
    this.cartService.cartItems$.subscribe(items => {
      this.cartItems = items;
    });
  }

  increment(item: CartItem): void {
    this.cartService.updateQuantity(item.id, 1);
  }

  decrement(item: CartItem): void {
    this.cartService.updateQuantity(item.id, -1);
  }

  removeItem(id: string | number): void {
    this.cartService.removeItem(id);
  }

  clearCart(): void {
    this.cartService.clearCart();
    this.paymentSuccess = false;
  }

  getPizzaItems(): CartItem[] {
    return this.cartItems.filter(i => !i.isCustom);
  }

  getIngredientItems(): CartItem[] {
    return this.cartItems.filter(i => i.isCustom);
  }

  getPizzaSubTotal(): number {
    return this.cartService.getPizzaTotal();
  }

  getIngredientsSubTotal(): number {
    return this.cartService.getIngredientsTotal();
  }

  getTotal(): number {
    return this.cartService.getTotal();
  }

  pay(): void {
    if (this.cartItems.length === 0) return;
    this.cartService.clearCart();
    this.paymentSuccess = true;
  }

  toggleIngredients(): void {
    this.showIngredientsDropdown = !this.showIngredientsDropdown;
  }

  onImageError(event: any): void {
    event.target.src = 'assets/images/PizzeriaLogo.png';
  }
}
