import {computed, effect, Injectable, signal} from '@angular/core';


export interface CartItem {
  edp: string;
  name: string;
  price: any;
  discount: any;
  net_price: any;
  quantity: any;
  stock: any;
  total: any;
}




@Injectable({ providedIn: 'root' })
export class CartService {

  private STORAGE_KEY = "orderProducts"

  private readonly _products = signal<CartItem[]>(this.load());
  private numberItems = signal(0);

  readonly items = this._products.asReadonly();
  readonly isEmpty = computed(() => this._products().length === 0);

  readonly totalsItems = computed(() => {

    console.log(this._products().length);
    return this._products().length;

  });


  constructor() {

    effect(() => {
      try {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this._products()));
      } catch {
      }
    });
  }

  add(product: any, quantity : any): void {

    this._products.update(items => {
      const existing = items.find(prod => prod.edp === product.sku);
      if (existing) {
        return items.map(i =>
          i.edp === product.sku
            ? {...i, quantity: i.quantity + quantity }
            : i,
        );
      }
      return [...items, {...product, edp: product.sku, name: product.name, price: 52.00, discount: product.discount, net_price: 20, quantity: quantity, stock: product.stock, total: "235.00" },];
    });

    this._products().forEach(item => console.log(item.edp));

  }

  updateQuantity(sku: string, quantity: number): any {

    this._products.update(items =>
        items.map(i => ( i.edp === sku ? {...i, quantity: quantity } : i)
      )
    )

    return this._products().find(i => i.edp === sku)?.quantity;
  }

  remove(sku: string): void {
    this._products.update(items => items.filter(i => i.edp !== sku));
  }

  clear(): void {
    this._products.set([]);
  }


  private load(): any[] {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);

      return raw ? (JSON.parse(raw) as any[]) : [];
    } catch {
      return [];
    }
  }

}
