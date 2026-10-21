import {HttpClient, HttpHeaders} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {Observable} from 'rxjs';
import {Product} from '../Class/Product';


@Injectable({
    providedIn: 'root'
})
export class ProductVisitedService {

    private apiUrl = "http://localhost:8080/osgwebshop";
    private readonly STORAGE_KEY = 'recently_viewed_products';
    private readonly MAX_ITEMS = 10;

    private listProductVisited: any[] = [];

    constructor(private http: HttpClient) {
    }

    save(productView: any): void {
        try {
            this.listProductVisited = this.getAll();
            console.log(this.listProductVisited);

            if(this.listProductVisited.length > 0) {
                this.listProductVisited = this.listProductVisited.filter(prod =>
                    prod.edp != productView.sku
                );

                console.log(this.listProductVisited);
                this.listProductVisited.unshift(productView);
                localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.listProductVisited));
            } else {

                this.listProductVisited.push(productView);
                console.log(this.listProductVisited);
                localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.listProductVisited));
            }
        } catch (err) {

            console.error('Failed to save recently viewed products', err);
        }
    }



    getAll(): any[] {
        try {
            const productViews = localStorage.getItem(this.STORAGE_KEY);
            console.log(productViews);
            return productViews ? (JSON.parse(productViews) as any[]) : [];
        } catch (err) {
            console.error('Failed to read recently viewed products', err);
            return [];
        }
    }


    getRecent(limit = 10): any[] {
        return this.getAll().slice(0, limit);
    }


    remove(productId: number): void {
        const filtered = this.getAll().filter(v => v.edp !== productId);
        this.save(filtered);
    }


    clear(): void {
        localStorage.removeItem(this.STORAGE_KEY);
    }


    getProductVisitedById(categ: any, sku: any): Promise<any> {

        let httpHeaders: HttpHeaders = new HttpHeaders();
        httpHeaders = httpHeaders.set("Content-Type", "application/json");

        console.log("proceed");
        return new Promise((resolve: any, reject: any) => {

            try {

                this.http.get(this.apiUrl + "product" + "/" + categ.toLowerCase() + "/" + sku, {headers: httpHeaders}).subscribe(resp => {
                    resolve(resp);
                });
            } catch (error) {
                reject(error);
            }

        });

    }

}
