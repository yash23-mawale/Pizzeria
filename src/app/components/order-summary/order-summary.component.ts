import { Component, EventEmitter, OnInit, OnDestroy, Output, HostListener } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { CartItem } from '../../models/cart-item';
import { CartService } from '../../services/cart.service';
import { LoginService } from '../../services/login.service';
import { SharedService } from '../../shared/services/shared.service';

@Component({
  selector: 'app-order-summary',
  templateUrl: './order-summary.component.html',
  styleUrls: ['./order-summary.component.css']
})
export class OrderSummaryComponent implements OnInit, OnDestroy {

  @Output() orderPlaced = new EventEmitter<any>();
  @Output() backToCart = new EventEmitter<void>();

  cartItems: CartItem[] = [];

  // Form Fields
  fullName: string = '';
  phone: string = '';
  address: string = '';
  city: string = '';
  state: string = '';
  pincode: string = '';
  paymentMethod: string = 'cod'; // 'cod' | 'upi'
  upiId: string = '';

  // Validation
  errorMessage: string = '';
  submitted: boolean = false;

  private userSub?: Subscription;
  private cartSub?: Subscription;

  constructor(
    private cartService: CartService,
    private loginService: LoginService,
    private sharedService: SharedService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // 1. Initial snapshot from current user
    this.refreshUserDetails();

    // 2. Reactively listen for profile changes in real-time
    this.userSub = this.loginService.currentUser$.subscribe(currentUser => {
      if (currentUser) {
        this.fullName = currentUser.name || '';
        this.phone = currentUser.phone || '';
      }
    });

    // 3. Subscribe to cart items
    this.cartSub = this.cartService.cartItems$.subscribe(items => {
      this.cartItems = items;
    });
  }

  // Refresh if window or tab regains focus
  @HostListener('window:focus')
  onWindowFocus(): void {
    this.refreshUserDetails();
  }

  private refreshUserDetails(): void {
    const currentUser = this.loginService.getCurrentUser();
    if (currentUser) {
      this.fullName = currentUser.name || '';
      this.phone = currentUser.phone || '';
    }
  }

  ngOnDestroy(): void {
    this.userSub?.unsubscribe();
    this.cartSub?.unsubscribe();
  }

  getPizzaItems(): CartItem[] {
    return this.cartItems.filter(i => !i.isCustom);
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

  onBackToCart(): void {
    this.backToCart.emit();
  }

  isUpiValid(): boolean {
    if (this.paymentMethod !== 'upi') return true;
    return !!this.upiId && this.upiId.trim().length >= 4 && this.upiId.includes('@');
  }

  onSubmitOrder(): void {
    this.submitted = true;
    this.errorMessage = '';

    if (!this.address || !this.address.trim()) {
      this.errorMessage = 'Please enter delivery address.';
      return;
    }

    if (!this.city || !this.city.trim()) {
      this.errorMessage = 'Please enter city.';
      return;
    }

    if (!this.state || !this.state.trim()) {
      this.errorMessage = 'Please enter state.';
      return;
    }

    if (!this.pincode || !/^\d{6}$/.test(this.pincode.trim())) {
      this.errorMessage = 'Please enter a valid 6-digit pincode.';
      return;
    }

    if (this.paymentMethod === 'upi') {
      if (!this.upiId || !this.upiId.trim()) {
        this.errorMessage = 'Please enter your UPI ID.';
        return;
      }
      if (!this.isUpiValid()) {
        this.errorMessage = 'Please enter a valid UPI ID (e.g. mobileNumber@upi or username@okhdfcbank).';
        return;
      }
    }

    if (this.cartItems.length === 0) {
      this.errorMessage = 'Your cart is empty. Please add pizzas to place an order.';
      return;
    }

    const orderData = {
      orderId: 'PIZ' + Math.floor(100000 + Math.random() * 900000),
      orderDate: new Date(),
      items: JSON.parse(JSON.stringify(this.cartItems)),
      pizzaSubTotal: this.getPizzaSubTotal(),
      ingredientsSubTotal: this.getIngredientsSubTotal(),
      total: this.getTotal(),
      deliveryAddress: {
        fullName: this.fullName,
        phone: this.phone,
        address: this.address.trim(),
        city: this.city.trim(),
        state: this.state.trim(),
        pincode: this.pincode.trim()
      },
      paymentMethod: this.paymentMethod === 'cod' ? 'Cash On Delivery' : 'UPI',
      upiId: this.paymentMethod === 'upi' ? this.upiId.trim() : undefined
    };

    this.orderPlaced.emit(orderData);
  }

  onImageError(event: any): void {
    event.target.src = 'assets/images/PizzeriaLogo.png';
  }
}
