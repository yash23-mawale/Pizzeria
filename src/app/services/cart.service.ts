import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { CartItem } from '../models/cart-item';

@Injectable({
  providedIn: 'root'
})
export class CartService {

  private readonly storageKey = 'pizzeria_cart_items';
  private cartItems: CartItem[] = [];

  private cartItemsSubject = new BehaviorSubject<CartItem[]>([]);
  public cartItems$: Observable<CartItem[]> = this.cartItemsSubject.asObservable();

  private cartCountSubject = new BehaviorSubject<number>(0);
  public cartCount$: Observable<number> = this.cartCountSubject.asObservable();

  constructor() {
    this.loadCart();
  }

  loadCart(): void {
    const saved = localStorage.getItem(this.storageKey);
    if (saved) {
      try {
        this.cartItems = JSON.parse(saved);
      } catch {
        this.cartItems = [];
      }
    } else {
      this.cartItems = [];
    }
    this.syncSubjects();
  }

  saveCart(): void {
    localStorage.setItem(this.storageKey, JSON.stringify(this.cartItems));
    this.syncSubjects();
  }

  private syncSubjects(): void {
    this.cartItemsSubject.next([...this.cartItems]);
    const pizzaCount = this.cartItems.filter(i => !i.isCustom).length;
    const totalCount = pizzaCount > 0 ? pizzaCount : this.cartItems.length;
    this.cartCountSubject.next(totalCount);
  }

  getCartItems(): CartItem[] {
    return [...this.cartItems];
  }

  isInCart(id: string | number): boolean {
    return this.cartItems.some(i => i.id === id);
  }

  addToCart(item: CartItem): void {
    const existingIndex = this.cartItems.findIndex(i => i.id === item.id);
    if (existingIndex > -1) {
      if (item.isCustom) {
        this.cartItems[existingIndex].quantity += item.quantity || 1;
      }
      // If a standard pizza is already in the cart, do not double add
    } else {
      this.cartItems.push({
        ...item,
        quantity: item.quantity || 1
      });
    }
    this.saveCart();
  }

  updateQuantity(id: string | number, delta: number): void {
    const item = this.cartItems.find(i => i.id === id);
    if (item) {
      item.quantity += delta;
      if (item.quantity <= 0) {
        this.removeItem(id);
        return;
      }
      this.saveCart();
    }
  }

  removeItem(id: string | number): void {
    this.cartItems = this.cartItems.filter(i => i.id !== id);
    this.saveCart();
  }

  clearCart(): void {
    this.cartItems = [];
    this.saveCart();
  }

  getPizzaTotal(): number {
    return this.cartItems
      .filter(i => !i.isCustom)
      .reduce((total, i) => total + (Number(i.price) * i.quantity), 0);
  }

  getIngredientsTotal(): number {
    return this.cartItems
      .filter(i => i.isCustom)
      .reduce((total, i) => total + (Number(i.price) * i.quantity), 0);
  }

  getTotal(): number {
    return this.cartItems.reduce((total, i) => total + (Number(i.price) * i.quantity), 0);
  }
}

