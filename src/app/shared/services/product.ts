import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Product } from '../model/product.model';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private httpClient: HttpClient = inject(HttpClient);

  public getProducts(search: string): Observable<Product[]> {
    return this.httpClient.get<Product[]>('/api/products', {
      params: {
        name: search,
      },
    });
  }
}
