import { Component, OnInit, HostListener, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { User } from '../../models/user';
import { CartService } from '../../services/cart.service';
import { LoginService } from '../../services/login.service';
import { SharedService } from '../../shared/services/shared.service';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent implements OnInit {

  cartCount: number = 0;
  currentUser: User | null = null;
  isDropdownOpen: boolean = false;
  isMenuCollapsed: boolean = true;

  // Modals state
  showProfileModal: boolean = false;
  showPasswordModal: boolean = false;

  // Profile Edit fields (All details except password)
  editName: string = '';
  editPhone: string = '';
  profileSuccessMsg: string = '';
  profileErrorMsg: string = '';

  // Change Password fields
  currentPassword: string = '';
  newPassword: string = '';
  confirmNewPassword: string = '';
  passwordSuccessMsg: string = '';
  passwordErrorMsg: string = '';

  // Password visibility toggles
  showCurrentPassword = false;
  showNewPassword = false;
  showConfirmNewPassword = false;

  constructor(
    private cartService: CartService,
    private loginService: LoginService,
    private sharedService: SharedService,
    private router: Router,
    private eRef: ElementRef
  ) {}

  ngOnInit(): void {
    this.cartService.cartCount$.subscribe(count => {
      this.cartCount = count;
    });
    this.loadUserData();
    this.loginService.currentUser$.subscribe(user => {
      this.currentUser = user;
      if (user) {
        this.editName = user.name;
        this.editPhone = user.phone;
      }
    });
  }

  // Close dropdown on outside click anywhere on the page
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const profileWrapper = this.eRef.nativeElement.querySelector('.profile-wrapper');
    if (profileWrapper && !profileWrapper.contains(event.target)) {
      this.isDropdownOpen = false;
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.isDropdownOpen = false;
    this.closeProfileModal();
    this.closePasswordModal();
  }

  loadUserData(): void {
    this.currentUser = this.loginService.getCurrentUser();
    if (this.currentUser) {
      this.editName = this.currentUser.name;
      this.editPhone = this.currentUser.phone;
    }
  }

  toggleMenu(): void {
    this.isMenuCollapsed = !this.isMenuCollapsed;
  }

  closeMenu(): void {
    this.isMenuCollapsed = true;
  }

  toggleDropdown(event?: MouseEvent): void {
    if (event) {
      event.stopPropagation();
    }
    this.isDropdownOpen = !this.isDropdownOpen;
    if (this.isDropdownOpen) {
      this.loadUserData();
    }
  }

  closeDropdown(): void {
    this.isDropdownOpen = false;
  }

  // --- Profile Modal ---
  openProfileModal(): void {
    this.loadUserData();
    this.profileSuccessMsg = '';
    this.profileErrorMsg = '';
    this.isDropdownOpen = false;
    this.showProfileModal = true;
  }

  closeProfileModal(): void {
    this.showProfileModal = false;
    this.profileSuccessMsg = '';
    this.profileErrorMsg = '';
  }

  saveProfile(): void {
    this.profileSuccessMsg = '';
    this.profileErrorMsg = '';

    if (!this.editName.trim() || !this.editPhone.trim()) {
      this.profileErrorMsg = 'Please enter both Name and Phone number.';
      return;
    }

    const phonePattern = /^[0-9]{10}$/;
    if (!phonePattern.test(this.editPhone.trim())) {
      this.profileErrorMsg = 'Phone number must be exactly 10 digits.';
      return;
    }

    const res = this.loginService.updateProfile(this.editName, this.editPhone);
    if (res.success) {
      this.profileSuccessMsg = res.message;
      this.loadUserData();
      setTimeout(() => {
        this.closeProfileModal();
      }, 1500);
    } else {
      this.profileErrorMsg = res.message;
    }
  }

  // --- Change Password Modal ---
  openPasswordModal(): void {
    this.currentPassword = '';
    this.newPassword = '';
    this.confirmNewPassword = '';
    this.showCurrentPassword = false;
    this.showNewPassword = false;
    this.showConfirmNewPassword = false;
    this.passwordSuccessMsg = '';
    this.passwordErrorMsg = '';
    this.isDropdownOpen = false;
    this.showPasswordModal = true;
  }

  closePasswordModal(): void {
    this.showPasswordModal = false;
    this.passwordSuccessMsg = '';
    this.passwordErrorMsg = '';
    this.showCurrentPassword = false;
    this.showNewPassword = false;
    this.showConfirmNewPassword = false;
  }

  changePassword(): void {
    this.passwordSuccessMsg = '';
    this.passwordErrorMsg = '';

    if (!this.currentPassword || !this.newPassword || !this.confirmNewPassword) {
      this.passwordErrorMsg = 'Please fill out all fields.';
      return;
    }

    if (this.newPassword.length < 6) {
      this.passwordErrorMsg = 'New password must be at least 6 characters.';
      return;
    }

    // Check if new password and confirm password match
    if (this.newPassword !== this.confirmNewPassword) {
      this.passwordErrorMsg = 'New password and Confirm password do not match!';
      return;
    }

    const res = this.loginService.updatePassword(this.currentPassword, this.newPassword);
    if (res.success) {
      this.passwordSuccessMsg = res.message;
      this.currentPassword = '';
      this.newPassword = '';
      this.confirmNewPassword = '';
      setTimeout(() => {
        this.closePasswordModal();
      }, 1800);
    } else {
      this.passwordErrorMsg = res.message;
    }
  }

  logout(): void {
    this.isDropdownOpen = false;
    this.loginService.logout();
    this.sharedService.setLoggedIn(false);
    this.router.navigate(['/']);
  }
}
