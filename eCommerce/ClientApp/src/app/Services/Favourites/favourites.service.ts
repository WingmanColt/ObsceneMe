import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, catchError, from, lastValueFrom, of, shareReplay, switchMap } from 'rxjs';
import { WebApiUrls } from 'src/app/configs/webApiUrls';
import { LocalStorageService } from '../LocalStorage/local-storage.service';
import { Products } from 'src/app/shared/classes/product';
import { CartItemState } from 'src/app/shared/classes/cart';

@Injectable({
  providedIn: 'root'
})
export class FavouritesService {
  private favProductsCache: CartItemState[] = [];

  private _favProductsData$ = new BehaviorSubject<void>(undefined);
  private favProductsCache$: Observable<Products[]> | null = null;

  constructor(
    private http: HttpClient,
    private config: WebApiUrls,
    private localStorageService: LocalStorageService
  ) {
    this.initializeCache();
  }

  private async initializeCache(): Promise<void> {
    const favItems = await this.localStorageService.get<CartItemState[]>('favItems');
    this.favProductsCache = Array.isArray(favItems) ? favItems : [];
  }

  public async addToFavouritesAsync(product: Products): Promise<boolean> {
    if (!product) return false;

    const index = this.favProductsCache.findIndex(item => item.productId === product.id);

    if (index > -1) {
      // Remove existing product
      this.favProductsCache.splice(index, 1);
    } else {
      // Add new product
      this.favProductsCache.push({ productId: product.id });
    }

    await this.refreshState();
    return true;
  }

  public isProductInFavourites(product: Products): Observable<boolean> {
    const exists = this.favProductsCache.some(item => item.productId === product.id);
    return of(exists);
  }

  private async refreshState(): Promise<void> {
    await this.localStorageService.set('favItems', this.favProductsCache);
    this.updateFavourites();
  }

  public get favProducts$(): Observable<Products[]> {
    if (!this.favProductsCache$) {
      this.favProductsCache$ = this._favProductsData$.pipe(
        switchMap(() => from(this.fetchFavourites())),
        shareReplay(1)
      );
    }
    return this.favProductsCache$;
  }

  private async fetchFavourites(): Promise<Products[]> {
    const storedFavItems = await this.localStorageService.get<CartItemState[]>('favItems');
    const favItems = Array.isArray(storedFavItems) ? storedFavItems : [];

    if (favItems.length === 0) return [];

    // Fetch product details from API
    try {
      const response = await lastValueFrom(
        this.http.put<Products[]>(this.config.setting['GetCartProducts'], favItems).pipe(
          catchError(err => {
            console.error('Error fetching favourite products:', err);
            return of([] as Products[]);
          })
        )
      );
      return response;
    } catch (err) {
      console.error('Error fetching favourite products:', err);
      return [];
    }
  }

  public updateFavourites(): void {
    this._favProductsData$.next();
  }

  public getFavouriteList(): Observable<CartItemState[]> {
    return of(this.favProductsCache);
  }
}
