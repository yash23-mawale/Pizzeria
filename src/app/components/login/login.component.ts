import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { User } from 'src/app/models/user';
import { LoginService } from 'src/app/services/login.service';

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
      return;
    }

    const user = this.loginService.login(this.loginData.email, this.loginData.password);
    if (user) {
      this.successMessage = `Welcome back, ${user.name}! Redirecting...`;
      setTimeout(() => {
        this.router.navigate(['/home']);
      }, 800);
    } else {
      this.errorMessage = 'Invalid email or password. Please try again or create an account.';
    }
  }

  signUp(): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (!this.User.name || !this.User.email || !this.User.phone || !this.User.password || !this.confirmPassword) {
      this.errorMessage = 'Please fill out all the fields.';
      return;
    }

    // Name validation
    if (this.User.name.trim().length < 2) {
      this.errorMessage = 'Please enter a valid full name.';
      return;
    }

    // Email validation
    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailPattern.test(this.User.email.trim())) {
      this.errorMessage = 'Please enter a valid email address.';
      return;
    }

    // Phone number 10-digit validation
    const phonePattern = /^[0-9]{10}$/;
    if (!phonePattern.test(this.User.phone.trim())) {
      this.errorMessage = 'Phone number must be exactly 10 digits.';
      return;
    }

    // Password matching validation
    if (this.User.password !== this.confirmPassword) {
      this.errorMessage = 'Passwords do not match. Please re-enter.';
      return;
    }

    // Password length validation
    if (this.User.password.length < 6) {
      this.errorMessage = 'Password must be at least 6 characters long.';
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
    }
  }
}
