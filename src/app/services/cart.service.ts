import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { CartItem, SelectedIngredient } from '../models/cart-item';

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

  private customizingPizzaSubject = new BehaviorSubject<any>(null);
  public customizingPizza$: Observable<any> = this.customizingPizzaSubject.asObservable();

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

  setCustomizingPizza(pizza: any, cartItemId?: string | number): void {
    const data = pizza ? { ...pizza, cartItemId } : null;
    this.customizingPizzaSubject.next(data);
    if (data) {
      sessionStorage.setItem('customizing_pizza', JSON.stringify(data));
    } else {
      sessionStorage.removeItem('customizing_pizza');
    }
  }

  getCustomizingPizza(): any {
    if (this.customizingPizzaSubject.value) {
      return this.customizingPizzaSubject.value;
    }
    const saved = sessionStorage.getItem('customizing_pizza');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        this.customizingPizzaSubject.next(parsed);
        return parsed;
      } catch {
        return null;
      }
    }
    return null;
  }

  clearCustomizingPizza(): void {
    this.customizingPizzaSubject.next(null);
    sessionStorage.removeItem('customizing_pizza');
  }

  addOrUpdateCustomizedPizza(pizza: any, customIngredients: SelectedIngredient[]): void {
    if (pizza.cartItemId) {
      const existing = this.cartItems.find(i => i.id === pizza.cartItemId);
      if (existing) {
        existing.customIngredients = customIngredients;
        this.saveCart();
        return;
      }
    }

    const existingIndex = this.cartItems.findIndex(i => i.id === pizza.id);
    if (existingIndex > -1) {
      this.cartItems[existingIndex].customIngredients = customIngredients;
    } else {
      this.cartItems.push({
        id: pizza.id,
        name: pizza.name,
        price: Number(pizza.price),
        quantity: 1,
        image: pizza.image,
        type: pizza.type,
        ingredients: pizza.ingredients,
        isCustom: false,
        customIngredients: customIngredients
      });
    }
    this.saveCart();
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
    let total = 0;
    for (const item of this.cartItems) {
      if (item.customIngredients && item.customIngredients.length > 0) {
        const ingSum = item.customIngredients.reduce((s, ing) => s + Number(ing.price), 0);
        total += ingSum * (item.quantity || 1);
      } else if (item.isCustom) {
        total += Number(item.price) * (item.quantity || 1);
      }
    }
    return total;
  }

  getAllCustomIngredients(): { tname: string; price: number; pizzaName?: string }[] {
    const list: { tname: string; price: number; pizzaName?: string }[] = [];
    for (const item of this.cartItems) {
      if (item.customIngredients && item.customIngredients.length > 0) {
        for (const ing of item.customIngredients) {
          list.push({
            tname: ing.tname,
            price: Number(ing.price),
            pizzaName: item.name
          });
        }
      } else if (item.isCustom) {
        list.push({
          tname: item.name,
          price: Number(item.price)
        });
      }
    }
    return list;
  }

  getTotal(): number {
    return this.getPizzaTotal() + this.getIngredientsTotal();
  }
}

