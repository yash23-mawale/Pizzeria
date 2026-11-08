import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CartItem } from '../../models/cart-item';
import { CartService } from '../../services/cart.service';
import { SharedService } from '../../shared/services/shared.service';

@Component({
  selector: 'app-cart',
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.css']
})
export class CartComponent implements OnInit {

  cartItems: CartItem[] = [];
  showIngredientsDropdown: boolean = false;
  paymentSuccess: boolean = false;
  isCheckingOut: boolean = false;
  lastOrderDetails: any = null;

  constructor(
    private cartService: CartService,
    private sharedService: SharedService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.cartService.cartItems$.subscribe(items => {
      this.cartItems = items;
      if (this.cartItems.length === 0 && !this.paymentSuccess) {
        this.isCheckingOut = false;
      }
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
    this.sharedService.ShowAlertMessage('Item removed from cart');
  }

  clearCart(): void {
    this.cartService.clearCart();
    this.paymentSuccess = false;
    this.isCheckingOut = false;
    this.lastOrderDetails = null;
    this.sharedService.ShowAlertMessage('Cart cleared!');
  }

  customizeCartPizza(item: CartItem): void {
    this.cartService.setCustomizingPizza({
      id: item.id,
      name: item.name,
      price: item.price,
      image: item.image,
      type: item.type,
      ingredients: item.ingredients,
      customIngredients: item.customIngredients || []
    }, item.id);
    this.router.navigate(['/build-pizza']);
  }

  getPizzaItems(): CartItem[] {
    return this.cartItems.filter(i => !i.isCustom);
  }

  getPizzaCount(): number {
    return this.getPizzaItems().reduce((sum, item) => sum + (item.quantity || 1), 0);
  }

  getAllCustomIngredients(): { tname: string; price: number; unitPrice?: number; count?: number; pizzaName?: string }[] {
    return this.cartService.getAllCustomIngredients();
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

  startCheckout(): void {
    if (this.cartItems.length === 0) return;
    this.isCheckingOut = true;
    this.paymentSuccess = false;
  }

  cancelCheckout(): void {
    this.isCheckingOut = false;
  }

  onOrderPlaced(orderData: any): void {
    this.lastOrderDetails = orderData;
    this.isCheckingOut = false;
    this.paymentSuccess = true;
    this.cartService.clearCart();
    this.sharedService.ShowSuccessMessage('Order placed successfully! 🍕🎉');
  }

  resetSuccess(): void {
    this.paymentSuccess = false;
    this.lastOrderDetails = null;
    this.isCheckingOut = false;
  }

  toggleIngredients(): void {
    this.showIngredientsDropdown = !this.showIngredientsDropdown;
  }

  onImageError(event: any): void {
    event.target.src = 'assets/images/PizzeriaLogo.png';
  }
}
