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
  filteredPizzas: Pizza[] = [];
  searchTerm: string = '';
  selectedType: 'all' | 'veg' | 'nonveg' = 'all';
  sortBy: 'default' | 'price-asc' | 'price-desc' = 'default';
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
      this.applyFilters();
    });

    this.cartService.cartItems$.subscribe(items => {
      this.cartItems = items;
    });
  }

  applyFilters(): void {
    let result = [...this.pizzas];

    // Filter by dietary type (veg / nonveg)
    if (this.selectedType !== 'all') {
      result = result.filter(p => p.type?.toLowerCase() === this.selectedType);
    }

    // Filter by search query (name and description only)
    if (this.searchTerm && this.searchTerm.trim() !== '') {
      const term = this.searchTerm.toLowerCase().trim();
      result = result.filter(p =>
        p.name.toLowerCase().includes(term) ||
        (p.description && p.description.toLowerCase().includes(term))
      );
    }

    // Sort by price
    if (this.sortBy === 'price-asc') {
      result.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (this.sortBy === 'price-desc') {
      result.sort((a, b) => Number(b.price) - Number(a.price));
    }

    this.filteredPizzas = result;
  }

  setTypeFilter(type: 'all' | 'veg' | 'nonveg'): void {
    this.selectedType = type;
    this.applyFilters();
  }

  resetFilters(): void {
    this.searchTerm = '';
    this.selectedType = 'all';
    this.sortBy = 'default';
    this.applyFilters();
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

    this.addedPizzaIds.add(pizza.id);
    setTimeout(() => {
      this.addedPizzaIds.delete(pizza.id);
    }, 2000);
  }

  onImageError(event: any): void {
    event.target.src = 'assets/images/PizzeriaLogo.png';
  }
}
