import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError, Subject } from 'rxjs';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

import { LiveSearch } from './live-search';
import { ProductService } from '../../shared/services/product';
import { Product } from '../../shared/model/product.model';

function createProduct(overrides: Partial<Product> & { id: number; name: string }): Product {
  return {
    addedDate: '2024-01-01',
    inStock: true,
    ...overrides,
  };
}

describe('LiveSearch', () => {
  let component: LiveSearch;
  let fixture: ComponentFixture<LiveSearch>;
  let getProductsSpy: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.useFakeTimers();

    getProductsSpy = vi.fn().mockReturnValue(of([]));

    TestBed.configureTestingModule({
      imports: [LiveSearch],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: ProductService,
          useValue: { getProducts: getProductsSpy },
        },
      ],
    });

    fixture = TestBed.createComponent(LiveSearch);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  /** Flush the initial startWith('') debounce and reset spy. */
  function flushInitial() {
    vi.advanceTimersByTime(300);
    getProductsSpy.mockClear();
  }

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('filtering products by inStock', () => {
    it('should only return products that are in stock', () => {
      const products: Product[] = [
        createProduct({ id: 1, name: 'In Stock Item', inStock: true }),
        createProduct({ id: 2, name: 'Out of Stock Item', inStock: false }),
        createProduct({ id: 3, name: 'Another In Stock', inStock: true }),
      ];
      getProductsSpy.mockReturnValue(of(products));
      vi.advanceTimersByTime(300);

      const result = component.searchProducts();
      expect(result.length).toBe(2);
      expect(result.every((p) => p.inStock)).toBe(true);
    });

    it('should return empty array when no products are in stock', () => {
      const products: Product[] = [
        createProduct({ id: 1, name: 'A', inStock: false }),
        createProduct({ id: 2, name: 'B', inStock: false }),
      ];
      getProductsSpy.mockReturnValue(of(products));
      vi.advanceTimersByTime(300);

      expect(component.searchProducts().length).toBe(0);
    });
  });

  describe('sorting results by newest addedDate', () => {
    it('should sort products by addedDate descending', () => {
      const products: Product[] = [
        createProduct({ id: 1, name: 'Old', addedDate: '2023-01-01' }),
        createProduct({ id: 2, name: 'Newest', addedDate: '2025-06-15' }),
        createProduct({ id: 3, name: 'Middle', addedDate: '2024-06-01' }),
      ];
      getProductsSpy.mockReturnValue(of(products));
      vi.advanceTimersByTime(300);

      const result = component.searchProducts();
      expect(result[0].name).toBe('Newest');
      expect(result[1].name).toBe('Middle');
      expect(result[2].name).toBe('Old');
    });
  });

  describe('isLoading status', () => {
    it('should set isLoading to true when search starts', () => {
      flushInitial();
      const subject = new Subject<Product[]>();
      getProductsSpy.mockReturnValue(subject.asObservable());

      component.searchControl.setValue('test');
      vi.advanceTimersByTime(300);

      expect(component.isLoading()).toBe(true);

      subject.next([]);
      subject.complete();
    });

    it('should set isLoading to false when results arrive', () => {
      flushInitial();
      getProductsSpy.mockReturnValue(of([]));

      component.searchControl.setValue('test');
      vi.advanceTimersByTime(300);

      expect(component.isLoading()).toBe(false);
    });

    it('should set isLoading to false on error', () => {
      flushInitial();
      getProductsSpy.mockReturnValue(throwError(() => new Error('fail')));

      component.searchControl.setValue('test');
      vi.advanceTimersByTime(300);

      expect(component.isLoading()).toBe(false);
    });
  });

  describe('catchError handling', () => {
    it('should return empty array on error', () => {
      flushInitial();
      getProductsSpy.mockReturnValue(throwError(() => new Error('Server error')));

      component.searchControl.setValue('test');
      vi.advanceTimersByTime(300);

      expect(component.searchProducts()).toEqual([]);
    });

    it('should set hasError to true on error', () => {
      flushInitial();
      getProductsSpy.mockReturnValue(throwError(() => new Error('fail')));

      component.searchControl.setValue('test');
      vi.advanceTimersByTime(300);

      expect(component.hasError()).toBe(true);
    });

    it('should reset hasError on new search', () => {
      flushInitial();
      getProductsSpy.mockReturnValue(throwError(() => new Error('fail')));

      component.searchControl.setValue('first');
      vi.advanceTimersByTime(300);

      expect(component.hasError()).toBe(true);

      getProductsSpy.mockReturnValue(of([]));

      component.searchControl.setValue('second');
      vi.advanceTimersByTime(300);

      expect(component.hasError()).toBe(false);
    });

    it('should continue working after an error', () => {
      flushInitial();
      getProductsSpy.mockReturnValue(throwError(() => new Error('fail')));

      component.searchControl.setValue('first');
      vi.advanceTimersByTime(300);

      expect(component.searchProducts()).toEqual([]);

      const products = [createProduct({ id: 1, name: 'Recovery' })];
      getProductsSpy.mockReturnValue(of(products));

      component.searchControl.setValue('second');
      vi.advanceTimersByTime(300);

      const result = component.searchProducts();
      expect(result.length).toBe(1);
      expect(result[0].name).toBe('Recovery');
    });
  });

  describe('debounceTime behavior', () => {
    it('should not call service before 300ms', () => {
      flushInitial();

      component.searchControl.setValue('test');
      vi.advanceTimersByTime(100);

      expect(getProductsSpy).not.toHaveBeenCalledWith('test');
    });

    it('should call service after 300ms', () => {
      flushInitial();

      component.searchControl.setValue('test');
      vi.advanceTimersByTime(300);

      expect(getProductsSpy).toHaveBeenCalledWith('test');
    });

    it('should only call service once for rapid inputs', () => {
      flushInitial();

      component.searchControl.setValue('t');
      vi.advanceTimersByTime(100);
      component.searchControl.setValue('te');
      vi.advanceTimersByTime(100);
      component.searchControl.setValue('tes');
      vi.advanceTimersByTime(100);
      component.searchControl.setValue('test');
      vi.advanceTimersByTime(300);

      expect(getProductsSpy).toHaveBeenCalledTimes(1);
      expect(getProductsSpy).toHaveBeenCalledWith('test');
    });
  });

  describe('distinctUntilChanged behavior', () => {
    it('should not call service again for the same query', () => {
      flushInitial();

      component.searchControl.setValue('test');
      vi.advanceTimersByTime(300);

      component.searchControl.setValue('test');
      vi.advanceTimersByTime(300);

      expect(getProductsSpy).toHaveBeenCalledTimes(1);
    });

    it('should call service again when query changes', () => {
      flushInitial();

      component.searchControl.setValue('test');
      vi.advanceTimersByTime(300);

      component.searchControl.setValue('other');
      vi.advanceTimersByTime(300);

      expect(getProductsSpy).toHaveBeenCalledTimes(2);
    });
  });

  describe('race conditions (switchMap cancellation)', () => {
    it('should cancel previous request when new query arrives', () => {
      flushInitial();

      const slowSubject = new Subject<Product[]>();
      const fastProducts = [createProduct({ id: 2, name: 'Fast Result' })];

      getProductsSpy.mockImplementation((query: string) => {
        if (query === 'slow') return slowSubject.asObservable();
        return of(fastProducts);
      });

      component.searchControl.setValue('slow');
      vi.advanceTimersByTime(300);

      component.searchControl.setValue('fast');
      vi.advanceTimersByTime(300);

      // Slow response arrives after fast — should be ignored
      slowSubject.next([createProduct({ id: 1, name: 'Slow Result' })]);
      slowSubject.complete();

      const result = component.searchProducts();
      expect(result.length).toBe(1);
      expect(result[0].name).toBe('Fast Result');
    });

    it('should only show results from the latest query', () => {
      flushInitial();

      const subject1 = new Subject<Product[]>();
      const subject2 = new Subject<Product[]>();

      let callCount = 0;
      getProductsSpy.mockImplementation(() => {
        callCount++;
        return callCount === 1 ? subject1.asObservable() : subject2.asObservable();
      });

      component.searchControl.setValue('first');
      vi.advanceTimersByTime(300);

      component.searchControl.setValue('second');
      vi.advanceTimersByTime(300);

      // Second request resolves
      subject2.next([createProduct({ id: 2, name: 'Second' })]);

      expect(component.searchProducts()[0].name).toBe('Second');

      // First request resolves late — should be ignored (unsubscribed by switchMap)
      subject1.next([createProduct({ id: 1, name: 'First' })]);

      expect(component.searchProducts().length).toBe(1);
      expect(component.searchProducts()[0].name).toBe('Second');
    });
  });
});
