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
        this.consolidateCart();
        localStorage.setItem(this.storageKey, JSON.stringify(this.cartItems));
      } catch {
        this.cartItems = [];
      }
    } else {
      this.cartItems = [];
    }
    this.syncSubjects();
  }

  private consolidateCart(): void {
    const consolidated: CartItem[] = [];
    for (const item of this.cartItems) {
      if (item.isCustom) {
        const existing = consolidated.find(i => i.isCustom && i.name === item.name);
        if (existing) {
          existing.quantity = (existing.quantity || 1) + (item.quantity || 1);
        } else {
          consolidated.push({ ...item });
        }
      } else {
        const existing = consolidated.find(i =>
          !i.isCustom &&
          i.name === item.name &&
          this.areIngredientsEqual(i.customIngredients, item.customIngredients)
        );
        if (existing) {
          existing.quantity = (existing.quantity || 1) + (item.quantity || 1);
        } else {
          consolidated.push({ ...item });
        }
      }
    }
    this.cartItems = consolidated;
  }

  saveCart(): void {
    localStorage.setItem(this.storageKey, JSON.stringify(this.cartItems));
    this.syncSubjects();
  }

  private syncSubjects(): void {
    this.cartItemsSubject.next([...this.cartItems]);
    const pizzaCount = this.cartItems
      .filter(i => !i.isCustom)
      .reduce((sum, item) => sum + (item.quantity || 1), 0);
    const totalCount = pizzaCount > 0 
      ? pizzaCount 
      : this.cartItems.reduce((sum, item) => sum + (item.quantity || 1), 0);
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

  private areIngredientsEqual(
    ings1?: SelectedIngredient[],
    ings2?: SelectedIngredient[]
  ): boolean {
    const arr1 = ings1 || [];
    const arr2 = ings2 || [];
    if (arr1.length !== arr2.length) {
      return false;
    }
    const ids1 = arr1.map(i => String(i.id != null ? i.id : i.tname)).sort();
    const ids2 = arr2.map(i => String(i.id != null ? i.id : i.tname)).sort();
    return ids1.every((val, index) => val === ids2[index]);
  }

  addOrUpdateCustomizedPizza(pizza: any, customIngredients: SelectedIngredient[]): void {
    if (pizza.cartItemId) {
      const existing = this.cartItems.find(i => i.id === pizza.cartItemId);
      if (existing) {
        // If modified to match another existing item in cart, merge into that item
        const duplicateMatch = this.cartItems.find(i =>
          i.id !== pizza.cartItemId &&
          !i.isCustom &&
          i.name === existing.name &&
          this.areIngredientsEqual(i.customIngredients, customIngredients)
        );

        if (duplicateMatch) {
          duplicateMatch.quantity = (duplicateMatch.quantity || 1) + (existing.quantity || 1);
          this.cartItems = this.cartItems.filter(i => i.id !== existing.id);
        } else {
          existing.customIngredients = customIngredients;
        }
        this.saveCart();
        return;
      }
    }

    // When customizing from Order Pizza:
    // Check if an item with the same pizza name and exact same custom ingredients already exists
    const matchingItem = this.cartItems.find(i =>
      !i.isCustom &&
      i.name === pizza.name &&
      this.areIngredientsEqual(i.customIngredients, customIngredients)
    );

    if (matchingItem) {
      // Increment existing item count if same pizza & same ingredients
      matchingItem.quantity = (matchingItem.quantity || 1) + 1;
    } else {
      // Create new separate item if different ingredients
      const uniqueId = `${pizza.id}-custom-${Date.now()}`;
      this.cartItems.push({
        id: uniqueId,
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
    if (item.isCustom) {
      const existing = this.cartItems.find(i => i.id === item.id);
      if (existing) {
        existing.quantity = (existing.quantity || 1) + (item.quantity || 1);
      } else {
        this.cartItems.push({ ...item, quantity: item.quantity || 1 });
      }
    } else {
      // Standard pizza without custom ingredients: if already in cart, increment quantity
      const existing = this.cartItems.find(i =>
        !i.isCustom &&
        (i.id === item.id || i.name === item.name) &&
        (!i.customIngredients || i.customIngredients.length === 0)
      );

      if (existing) {
        existing.quantity = (existing.quantity || 1) + (item.quantity || 1);
      } else {
        this.cartItems.push({
          ...item,
          quantity: item.quantity || 1
        });
      }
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

  getAllCustomIngredients(): { tname: string; price: number; unitPrice: number; count: number; pizzaName?: string }[] {
    const map = new Map<string, { tname: string; price: number; unitPrice: number; count: number; pizzaNames: Set<string> }>();

    for (const item of this.cartItems) {
      const qty = item.quantity || 1;
      if (item.customIngredients && item.customIngredients.length > 0) {
        for (const ing of item.customIngredients) {
          const key = ing.tname;
          const unitPrice = Number(ing.price);
          const lineCost = unitPrice * qty;
          const existing = map.get(key);
          if (existing) {
            existing.count += qty;
            existing.price += lineCost;
            if (item.name) existing.pizzaNames.add(item.name);
          } else {
            const pizzaNames = new Set<string>();
            if (item.name) pizzaNames.add(item.name);
            map.set(key, {
              tname: ing.tname,
              price: lineCost,
              unitPrice: unitPrice,
              count: qty,
              pizzaNames
            });
          }
        }
      } else if (item.isCustom) {
        const key = item.name;
        const unitPrice = Number(item.price);
        const lineCost = unitPrice * qty;
        const existing = map.get(key);
        if (existing) {
          existing.count += qty;
          existing.price += lineCost;
        } else {
          map.set(key, {
            tname: item.name,
            price: lineCost,
            unitPrice: unitPrice,
            count: qty,
            pizzaNames: new Set<string>()
          });
        }
      }
    }

    return Array.from(map.values()).map(entry => ({
      tname: entry.tname,
      price: entry.price,
      unitPrice: entry.unitPrice,
      count: entry.count,
      pizzaName: Array.from(entry.pizzaNames).join(', ')
    }));
  }

  getTotal(): number {
    return this.getPizzaTotal() + this.getIngredientsTotal();
  }
}

