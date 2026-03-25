import { Injectable } from '@angular/core';
import {InMemoryDbService} from 'angular-in-memory-web-api';

@Injectable({
  providedIn: 'root',
})
export class MockData implements InMemoryDbService {
  createDb() {
    const products = [
      { id: 1, name: 'Klawiatura mechaniczna Keychron', addedDate: '2023-11-15T10:30:00Z', inStock: true },
      { id: 2, name: 'Klawiatura membranowa Logitech', addedDate: '2024-02-10T14:00:00Z', inStock: false },
      { id: 3, name: 'Myszka bezprzewodowa MX Master 3', addedDate: '2023-08-05T09:15:00Z', inStock: true },
      { id: 4, name: 'Monitor Dell UltraSharp 27', addedDate: '2024-01-20T16:45:00Z', inStock: true },
      { id: 5, name: 'Kabel USB-C Baseus 2m', addedDate: '2022-12-01T11:00:00Z', inStock: false },
      { id: 6, name: 'Podkładka pod mysz SteelSeries', addedDate: '2024-03-01T08:20:00Z', inStock: true },
    ];
    return { products };
  }


}

