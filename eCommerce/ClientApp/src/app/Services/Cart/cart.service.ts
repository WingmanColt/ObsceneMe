import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import {
  BehaviorSubject,
  from,
  lastValueFrom,
  map,
  Observable,
  of,
  shareReplay,
  switchMap,
  catchError,
} from "rxjs";
import { WebApiUrls } from "../../configs/webApiUrls";
import { CartItemState } from "../../shared/classes/cart";
import { Products } from "../../shared/classes/product";
import { LocalStorageService } from "../LocalStorage/local-storage.service";

@Injectable({
  providedIn: "root",
})
export class CartService {
  // Cached cart
  private cartCache: CartItemState[] = [];

  // Subject to trigger data refresh
  private _triggerFetch$ = new BehaviorSubject<void>(undefined);

  // Cached observable for cart products
  private cartProductsCache$: Observable<[Products[], number]> | null = null;

  private cartLengthSubject = new BehaviorSubject<number>(0);
  cartLength$ = this.cartLengthSubject.asObservable();

  constructor(
    private http: HttpClient,
    private config: WebApiUrls,
    private localStorageService: LocalStorageService
  ) {
    this.initializeCache();
  }

  private async initializeCache(): Promise<void> {
    const storedCartItems = await this.getStoredCartItems();
    this.cartCache = Array.isArray(storedCartItems)
      ? storedCartItems
      : [];
    this.cartLengthSubject.next(this.cartCache.length);
    this.updateCart();
  }

  public async addToCartAsync(
    product: Products,
    quantity: number,
    selectedVariants?: any[],
    selectedBundle?: any
  ): Promise<boolean> {
    if (!product) return false;

    const qty = quantity > 0 ? quantity : 1;

    if (!this.calculateStockCounts(product, qty)) return false;

    const index = this.cartCache.findIndex((item) => item.productId === product.id);

    if (index !== -1) {
      this.cartCache[index].customerPreferenceQuantity += qty;
    } else {
      this.cartCache.push({
        productId: product.id,
        customerPreferenceQuantity: qty,
        selectedVariants,
        selectedBundle,
      });
    }

    await this.refreshState();
    this.updateCart();
    return true;
  }

  public calculateStockCounts(product: Products, quantity: number): boolean {
    return product.quantity >= quantity;
  }

  public productQuantity(product: Products): Observable<number> {
    const item = this.cartCache.find((i) => i.productId === product.id);
    return of(item?.customerPreferenceQuantity ?? 0);
  }

  public async isInCart(product: Products): Promise<CartItemState | undefined> {
    return this.cartCache.find((i) => i.productId === product.id);
  }

  public getProductQuantity(product: Products): number {
    return this.cartCache.find((i) => i.productId === product.id)?.customerPreferenceQuantity ?? 0;
  }

  public async changeProductQuantity(product: Products, increment: boolean): Promise<number> {
    const item = this.cartCache.find((i) => i.productId === product.id);
    if (!item) return 0;

    item.customerPreferenceQuantity += increment ? 1 : -1;
    await this.refreshState();
    return item.customerPreferenceQuantity;
  }

  public get cartProducts$(): Observable<[Products[], number]> {
    if (!this.cartProductsCache$) {
      this.cartProductsCache$ = this._triggerFetch$.pipe(
        switchMap(() => from(this.fetchCartProducts())),
        map((items) => [items, items.length] as [Products[], number]),
        shareReplay(1)
      );
    }
    return this.cartProductsCache$;
  }

  public getTotalAmount(totalDiscount = 0, shippingCost = 0): Observable<number> {
    return this.cartProducts$.pipe(
      map(([products]) => {
        return products.reduce((total, product) => {
          if (!product) return total;

          const localItem = this.cartCache.find((i) => i.productId === product.id);
          const bundle = localItem?.selectedBundle?.[0];

          const price = bundle?.price ?? product.price;
          const discountRate = bundle?.discountRate ?? product.discountRate;

          const discountedPrice = this.calculateDiscountedPrice(price, discountRate);
          const totalPriceForProduct = discountedPrice * (localItem?.customerPreferenceQuantity ?? 0);

          return total + this.calculateProductTotal(totalPriceForProduct, totalDiscount, shippingCost);
        }, 0);
      })
    );
  }

  private calculateDiscountedPrice(price: number, discountRate: number): number {
    return discountRate > 0 ? price - discountRate : price;
  }

  private calculateProductTotal(totalPriceForProduct: number, totalDiscount: number, shippingCost: number): number {
    const discountAmount = totalPriceForProduct * totalDiscount;
    return totalDiscount > 0
      ? totalPriceForProduct - discountAmount + shippingCost
      : totalPriceForProduct + shippingCost;
  }

  public async removeCartItem(product: Products): Promise<boolean> {
    const index = this.cartCache.findIndex((i) => i.productId === product.id);
    if (index > -1) {
      this.cartCache.splice(index, 1);
      await this.refreshState();
      this.updateCart();
      return true;
    }
    return false;
  }

  public async ClearCart(): Promise<void> {
    this.cartCache = [];
    await this.refreshState();
    this.updateCart();
  }

  private async refreshState(): Promise<void> {
    await this.localStorageService.set("cartItems", this.cartCache);
    this.cartLengthSubject.next(this.cartCache.length);
  }

  private async fetchCartProducts(): Promise<Products[]> {
    const storedCartItems = await this.getStoredCartItems();
    if (!storedCartItems || storedCartItems.length === 0) return [];

    const fetchedProducts = await lastValueFrom(
      this.http.put<Products[]>(this.config.setting["GetCartProducts"], this.cartCache).pipe(
        catchError((err) => {
          console.error("Error fetching cart products:", err);
          return of([]);
        })
      )
    );

    // Override with localStorage values (bundles)
    return fetchedProducts.map((product) => {
      const localItem = storedCartItems.find((i) => i.productId === product.id);
      const bundle = localItem?.selectedBundle?.[0];

      return {
        ...product,
        title: bundle?.title ?? product.title,
        price: bundle?.price ?? product.price,
        discountRate: bundle?.discountRate ?? product.discountRate,
        image: bundle?.imageSrc ?? product.image,
        customerPreferenceQuantity: localItem?.customerPreferenceQuantity ?? product.customerPreferenceQuantity,
      };
    });
  }

  public updateCart() {
    this.cartProductsCache$ = null;
    this._triggerFetch$.next();
  }

  public getCartLength(): Observable<number> {
    return of(this.cartCache.length);
  }

  private async getStoredCartItems(): Promise<CartItemState[]> {
    const raw = localStorage.getItem("cartItems");
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as CartItemState[]) : [];
    } catch (e) {
      console.error("Error parsing stored cart items:", e);
      return [];
    }
  }
}
