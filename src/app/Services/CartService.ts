import {computed, effect, Injectable, signal} from '@angular/core';
import {DecimalPipe} from "@angular/common";
import {HttpClient, HttpHeaders, HttpParams} from "@angular/common/http";
import {Observable} from "rxjs";
import {environment} from "../Environments/environment";
import {ImportLineRequest, ImportLineResult} from "../Class/ImportLineResult";


export interface CartItem {
    sku: string;
    name: string;
    price: any;
    currency: any;
    discount: any;
    net_price: any;
    quantity: any;
    stock: any;
    total: any;
    compiere_product_id: any;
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

        console.log(price);

        this._products.update(items => {
            const existing = items.find(prod => prod.sku === product.sku);
            if (existing) {
                return items.map(i =>
                    i.sku === product.sku
                        ? {...i, quantity: i.quantity + quantity }
                        : i,
                );
            }
            return [...items, {...product, sku: product.sku, name: product.name, price: price?.unit_price, currency: price.currency, discount: price?.discount, net_price: price?.std_unit_pricescg, quantity: quantity, stock: product.stock, total: this.decimalPipe.transform(price.std_unit_pricescg * quantity, '1.0-2'), compiere_product_id: product.compiere_product_id },];
        });

        this._products().forEach(item => console.log(item.sku));

    }



    updatePrice(sku: string, quantity: number,  price: number): any {

        this._products.update(items =>
            items.map(i => ( i.sku === sku ? {...i, net_price: price, quantity: quantity, total: price * quantity } : i)
            )
        )

        return this._products().find(i => i.sku === sku)?.quantity;
    }



    remove(sku: string): void {
        this._products.update(items => items.filter(i => i.sku !== sku));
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

        const headers = new HttpHeaders({
             'sessionId': userInfo.session_id,
             'custId': userInfo.cust_id,
             'countryId': userInfo.country_id
        });

        console.log(userInfo);
        return this.http.get(this.apiUrl + "/cart/getTransporters", { headers });
    }



    createOrder(orderInfo: any, user: any) {

        const httpHeaders = new HttpHeaders({
            'Content-Type': 'application/json',
            'client': user.cust_id,
            'session': user.session_id
        });


        let httpBody = JSON.stringify(orderInfo);

        return this.http.post(this.apiUrl + "/cart/createOrder", httpBody, {headers: httpHeaders});
    }


    resolveImportFile(lines: ImportLineRequest[], user: any): Observable<any> {

        const httpHeaders = new HttpHeaders({
            'Content-Type': 'application/json',
            'client': user.cust_id,
            'session': user.session_id,
            'organisation': user.org_id,
            'currency': "EUR"
        });

        const body = lines.map(l => ({ item_id: l.sku, qty: l.quantity }));

        return  this.http.post(this.apiUrl + "/cart/resolveFile", body, {headers: httpHeaders});
    }

}
