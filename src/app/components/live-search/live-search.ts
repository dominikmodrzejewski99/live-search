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
import {DatePipe} from '@angular/common';
import {Product} from '../../shared/model/product.model';
import { ProductService } from '../../shared/services/product';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-live-search',
  imports: [ReactiveFormsModule, DatePipe],
  templateUrl: './live-search.html',
  styleUrl: './live-search.css',
})
export class LiveSearch {
  private productsService = inject(ProductService);

  public hasError = signal(false);

  public isLoading = signal(false);
  public searchControl: FormControl = new FormControl<string>('');

  public searchProducts$: Observable<Product[]> = this.searchControl.valueChanges.pipe(
    startWith(''),
    debounceTime(300),
    distinctUntilChanged(),
    tap(() => this.hasError.set(false)),
    switchMap((query: string) => {
      this.isLoading.set(true);

      return this.productsService.getProducts(query).pipe(
        map((products) =>
          products
            .filter((product) => product.inStock)
            .sort((a, b) => new Date(b.addedDate).getTime() - new Date(a.addedDate).getTime()),
        ),
        tap(() => this.isLoading.set(false)),
        catchError(() => {
          this.hasError.set(true);
          this.isLoading.set(false);
          return of([]);
        }),
      );
    }),
    takeUntilDestroyed(),
  );

  public searchProducts = toSignal(this.searchProducts$, {initialValue: []});
}
