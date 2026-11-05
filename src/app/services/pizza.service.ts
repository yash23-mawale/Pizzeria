import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, of } from 'rxjs';
import { Pizza } from '../models/pizza';
import { Ingredient } from '../models/ingredient';

@Injectable({
  providedIn: 'root'
})
export class PizzaService {

  private pizzasUrl = 'assets/data/pizza.json';
  private ingredientsUrl = 'assets/data/ingredients.json';

  constructor(private http: HttpClient) {}

  getPizzas(): Observable<Pizza[]> {
    return this.http.get<Pizza[]>(this.pizzasUrl).pipe(
      catchError(err => {
        console.error('Error fetching pizzas:', err);
        return of([]);
      })
    );
  }

  getIngredients(): Observable<Ingredient[]> {
    return this.http.get<Ingredient[]>(this.ingredientsUrl).pipe(
      catchError(err => {
        console.error('Error fetching ingredients:', err);
        return of([]);
      })
    );
  }
}

