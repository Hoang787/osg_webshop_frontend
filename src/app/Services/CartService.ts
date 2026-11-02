import {computed, effect, Injectable, signal} from '@angular/core';
import {DecimalPipe} from "@angular/common";
import {HttpClient, HttpParams} from "@angular/common/http";
import {Observable} from "rxjs";
import {environment} from "../Environments/environment";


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

    private apiUrl: string = environment.apiUrl;

    private STORAGE_KEY = "orderProducts"

    private readonly _products = signal<CartItem[]>(this.load());
    private numberItems = signal(0);

    readonly items = this._products.asReadonly();
    readonly isEmpty = computed(() => this._products().length === 0);

    readonly totalsItems = computed(() => {

        console.log(this._products().length);
        return this._products().length;

    });


    private headers: any = {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    };


    constructor(private decimalPipe: DecimalPipe, private http: HttpClient) {

        effect(() => {
            try {
                localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this._products()));
            } catch {
            }
        });
    }

    add(product: any, quantity : any, price: any): void {

        this._products.update(items => {
            const existing = items.find(prod => prod.edp === product.sku);
            if (existing) {
                return items.map(i =>
                    i.edp === product.sku
                        ? {...i, quantity: i.quantity + quantity }
                        : i,
                );
            }
            return [...items, {...product, edp: product.sku, name: product.name, price: price?.unit_price, discount: price?.discount, net_price: price?.std_unit_pricescg, quantity: quantity, stock: product.stock, total: this.decimalPipe.transform(price.std_unit_pricescg * quantity, '1.0-2') },];
        });

        this._products().forEach(item => console.log(item.edp));

    }


    calculateTotal(price: any, quantity: any): any {

        return price[0].std_unit_pricescg * quantity;
    }




    updateQuantity(sku: string, quantity: number): any {

        this._products.update(items =>
            items.map(i => ( i.edp === sku ? {...i, quantity: quantity, total:  this.decimalPipe.transform(i.net_price * quantity, '1.0-2')} : i)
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


    getTransportersByCountry(userInfo: any): Observable<any> {

        let queryParams = new HttpParams()
            .set('sessionId', userInfo.session_id)
            .set('custId', userInfo.cust_id)
            .set('countryId', userInfo.country_id);

        console.log(userInfo);
        return this.http.get(this.apiUrl + "/cart/getTransporters", {params: queryParams});
    }

}
