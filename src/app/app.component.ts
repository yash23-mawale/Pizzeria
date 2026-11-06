import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { Observable, Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';
import { SharedService, ToastMessage } from './shared/services/shared.service';
import { LoginService } from './services/login.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'Pizzeria';
  isLoggedIn: boolean = false;
  message$: Observable<ToastMessage | null>;
  private sub: Subscription = new Subscription();

  constructor(
    public sharedService: SharedService,
    private loginService: LoginService,
    private router: Router
  ) {
    this.message$ = this.sharedService.message$;
  }

  ngOnInit(): void {
    this.updateLayoutState(this.router.url);

    this.sub.add(
      this.router.events.pipe(
        filter(event => event instanceof NavigationEnd)
      ).subscribe((event: any) => {
        this.updateLayoutState(event.urlAfterRedirects || event.url);
      })
    );

    this.sub.add(
      this.loginService.isLoggedIn$.subscribe(loggedIn => {
        const isLoginRoute = this.router.url === '/' || this.router.url === '' || this.router.url.startsWith('/?');
        this.isLoggedIn = loggedIn && !isLoginRoute;
        this.sharedService.setLoggedIn(this.isLoggedIn);
      })
    );
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }

  private updateLayoutState(url: string): void {
    const isLoginRoute = url === '/' || url === '' || url.startsWith('/?');
    const userLoggedIn = this.loginService.isLoggedIn();
    this.isLoggedIn = userLoggedIn && !isLoginRoute;
    this.sharedService.setLoggedIn(this.isLoggedIn);
  }

  closeMessage(): void {
    this.sharedService.ClearMessage();
  }
}
