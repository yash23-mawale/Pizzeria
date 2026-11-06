import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { LoginService } from '../services/login.service';
import { SharedService } from '../shared/services/shared.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {

  constructor(
    private loginService: LoginService,
    private sharedService: SharedService,
    private router: Router
  ) {}

  canActivate(): boolean | UrlTree {
    if (this.loginService.isLoggedIn()) {
      return true;
    }

    this.sharedService.ShowErrorMessage('Please log in first to access Pizzeria!');
    return this.router.parseUrl('/');
  }
}

