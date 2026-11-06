import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { User } from '../../models/user';
import { LoginService } from '../../services/login.service';
import { SharedService } from '../../shared/services/shared.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {

  isLoginTab: boolean = true;

  // Sign up model
  User: User = {
    name: '',
    email: '',
    phone: '',
    password: ''
  };

  confirmPassword: string = '';

  // Login model
  loginData = {
    email: '',
    password: ''
  };

  errorMessage: string = '';
  successMessage: string = '';

  // Password visibility toggles
  showLoginPassword = false;
  showSignupPassword = false;
  showSignupConfirmPassword = false;

  constructor(
    private loginService: LoginService,
    private sharedService: SharedService,
    private router: Router
  ) {}

  toggleTab(isLogin: boolean): void {
    this.isLoginTab = isLogin;
    this.errorMessage = '';
    this.successMessage = '';
    this.confirmPassword = '';
    this.showLoginPassword = false;
    this.showSignupPassword = false;
    this.showSignupConfirmPassword = false;
  }

  login(): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (!this.loginData.email || !this.loginData.password) {
      this.errorMessage = 'Please enter both Email/Username and Password.';
      this.sharedService.ShowErrorMessage(this.errorMessage);
      return;
    }

    const user = this.loginService.login(this.loginData.email, this.loginData.password);
    if (user) {
      this.sharedService.setLoggedIn(true);
      this.successMessage = `Welcome back, ${user.name}! Redirecting...`;
      this.sharedService.ShowSuccessMessage(`Welcome back, ${user.name}!`);
      setTimeout(() => {
        this.router.navigate(['/home']);
      }, 800);
    } else {
      this.errorMessage = 'Invalid email or password. Please try again or create an account.';
      this.sharedService.ShowErrorMessage(this.errorMessage);
    }
  }

  signUp(): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (!this.User.name || !this.User.email || !this.User.phone || !this.User.password || !this.confirmPassword) {
      this.errorMessage = 'Please fill out all the fields.';
      this.sharedService.ShowErrorMessage(this.errorMessage);
      return;
    }

    // Name validation
    if (this.User.name.trim().length < 2) {
      this.errorMessage = 'Please enter a valid full name.';
      this.sharedService.ShowErrorMessage(this.errorMessage);
      return;
    }

    // Email validation
    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailPattern.test(this.User.email.trim())) {
      this.errorMessage = 'Please enter a valid email address.';
      this.sharedService.ShowErrorMessage(this.errorMessage);
      return;
    }

    // Phone number 10-digit validation
    const phonePattern = /^[0-9]{10}$/;
    if (!phonePattern.test(this.User.phone.trim())) {
      this.errorMessage = 'Phone number must be exactly 10 digits.';
      this.sharedService.ShowErrorMessage(this.errorMessage);
      return;
    }

    // Password matching validation
    if (this.User.password !== this.confirmPassword) {
      this.errorMessage = 'Passwords do not match. Please re-enter.';
      this.sharedService.ShowErrorMessage(this.errorMessage);
      return;
    }

    // Password length validation
    if (this.User.password.length < 6) {
      this.errorMessage = 'Password must be at least 6 characters long.';
      this.sharedService.ShowErrorMessage(this.errorMessage);
      return;
    }

    const added = this.loginService.addUser({
      name: this.User.name.trim(),
      email: this.User.email.trim(),
      phone: this.User.phone.trim(),
      password: this.User.password
    });

    if (added) {
      this.successMessage = 'Registration successful! You can now log in.';
      this.sharedService.ShowSuccessMessage(this.successMessage);
      this.loginData.email = this.User.email;
      this.loginData.password = '';
      
      // Reset form
      this.User = {
        name: '',
        email: '',
        phone: '',
        password: ''
      };
      this.confirmPassword = '';

      // Switch to login tab after short delay
      setTimeout(() => {
        this.isLoginTab = true;
      }, 1500);
    } else {
      this.errorMessage = 'An account with this email already exists.';
      this.sharedService.ShowErrorMessage(this.errorMessage);
    }
  }
}
