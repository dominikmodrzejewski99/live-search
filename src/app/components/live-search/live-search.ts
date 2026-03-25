import {Component, inject, signal} from '@angular/core';
import {FormControl, ReactiveFormsModule} from '@angular/forms';
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  map,
  Observable, of,
  startWith,
  switchMap, tap
} from 'rxjs';
import {HttpClient} from '@angular/common/http';
import {AsyncPipe, DatePipe} from '@angular/common';
import {Product} from '../../shared/model/product.model';

@Component({
  selector: 'app-live-search',
  imports: [
    ReactiveFormsModule,
    AsyncPipe,
    DatePipe
  ],
  templateUrl: './live-search.html',
  styleUrl: './live-search.css',
})
export class LiveSearch {
  private http = inject(HttpClient);

  public isLoading = signal(false);
  public searchControl: FormControl = new FormControl('');

  public searchProducts: Observable<Product[]> = this.searchControl.valueChanges.pipe(
    startWith(''),
    debounceTime(300),
    distinctUntilChanged(),
    switchMap((query: string) => {
      this.isLoading.set(true);
      const url = query ? `/api/products?name=^${query}` : '/api/products';

      return this.http.get<Product[]>(url).pipe(
        map(products => products
          .filter(product => product.inStock)
          .sort((a, b) => new Date(b.addedDate).getTime() - new Date(a.addedDate).getTime())
        ),
        tap(() => this.isLoading.set(false)),
        catchError(() => {
          this.isLoading.set(false);
          return of([]);
        })
      );
    })
  );
}
