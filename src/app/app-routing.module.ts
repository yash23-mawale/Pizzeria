import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomeComponent } from './components/home/home.component';
import { LoginComponent } from './components/login/login.component';
import { OrderPizzaComponent } from './components/order-pizza/order-pizza.component';
import { BuildPizzaComponent } from './components/build-pizza/build-pizza.component';
import { CartComponent } from './components/cart/cart.component';

const routes: Routes = [
  { path: '', component: LoginComponent, pathMatch: 'full' },
  { path: 'home', component: HomeComponent },
  { path: 'order-pizza', component: OrderPizzaComponent },
  { path: 'build-pizza', component: BuildPizzaComponent },
  { path: 'cart', component: CartComponent },
  { path: '**', redirectTo: '' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
