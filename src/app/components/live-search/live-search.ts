import {Component, inject} from '@angular/core';
import {FormControl, ReactiveFormsModule} from '@angular/forms';
import {debounceTime, distinctUntilChanged, Observable, switchMap} from 'rxjs';
import {HttpClient} from '@angular/common/http';
import {AsyncPipe} from '@angular/common';
import {Product} from '../../shared/model/product.model';

@Component({
  selector: 'app-live-search',
  imports: [
    ReactiveFormsModule,
    AsyncPipe
  ],
  templateUrl: './live-search.html',
  styleUrl: './live-search.css',
})
export class LiveSearch {
  private http = inject(HttpClient);

  public searchControl: FormControl = new FormControl('');

  public searchProducts: Observable<Product[]> = this.searchControl.valueChanges.pipe(
    distinctUntilChanged(),
    debounceTime(300),
    switchMap((query: string) => this.http.get<Product[]>(`/api/products?name=^${query}`)
  ));
}
