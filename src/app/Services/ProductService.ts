import {Injectable} from '@angular/core';
import {HttpClient, HttpHeaders} from '@angular/common/http';
import {Observable} from 'rxjs';
import {Filter_Selected} from '../Class/Filter_Selected';
import {Filter_Selected_Categ} from '../Class/Filter_Selected_Categ';
import {environment} from "../Environments/environment";


@Injectable({
  providedIn: 'root'
})
export class ProductService {

  private apiUrl: string = environment.apiUrl;

  constructor(private http: HttpClient) {

  }


  getProductById(categ: any, sku: any): Promise<any> {

    let httpHeaders: HttpHeaders = new HttpHeaders();
    httpHeaders = httpHeaders.set("Content-Type", "application/json");

    console.log(categ);
    return new Promise((resolve: any, reject: any) => {

      try {
        this.http.get(this.apiUrl + "/product/" + categ.toLowerCase() + "/" + sku, {headers: httpHeaders}).subscribe(resp => {
          resolve(resp);
        });
      } catch (error) {
         reject(error);
      }

    });



  }



  getProducts(categ: any): Observable<any> {

    let httpHeaders: HttpHeaders = new HttpHeaders();
    httpHeaders = httpHeaders.set("Content-Type", "application/json");

    return this.http.get(this.apiUrl + "/product/" + categ.toLowerCase() , { headers: httpHeaders});
  }


  getProductsBySearch(filtersCateg: any): Observable<any> {

    let httpHeaders: HttpHeaders = new HttpHeaders();
    httpHeaders = httpHeaders.set("Content-Type", "application/json");

    let httpBody = JSON.stringify(filtersCateg);

    return this.http.post(this.apiUrl  + "/product/search", httpBody, { headers: httpHeaders});
  }


  getProductBySearchSku(sku: any) : Observable<any> {
    let httpHeaders: HttpHeaders = new HttpHeaders();

    return this.http.get(this.apiUrl + "/product/search/" + sku, {headers: httpHeaders});
  }


  getFilters(categ: any): Observable<any> {

    let httpHeaders: HttpHeaders = new HttpHeaders();
    httpHeaders = httpHeaders.set("Content-Type", "application/json");

     return this.http.get(this.apiUrl + "/product/" + categ.toLowerCase() + "/filters", { headers: httpHeaders})
  }

  getFiltersByCriterias(criterias: Filter_Selected_Categ): Observable<any> {

    let httpHeaders: HttpHeaders = new HttpHeaders();
    httpHeaders = httpHeaders.set("Content-Type", "application/json");

    let httpBody = JSON.stringify(criterias);
    console.log(httpBody);

    return this.http.post(this.apiUrl + "/product/" + criterias.category.toLowerCase() + "/filterByCriterias", httpBody, {headers: httpHeaders});
  }

  getProductByFilters(criterias: Filter_Selected_Categ): Observable<any> {

    let httpHeaders: HttpHeaders = new HttpHeaders();
    httpHeaders = httpHeaders.set("Content-Type", "application/json");

    let httpBody = JSON.stringify(criterias);
    console.log(httpBody);

    return this.http.post(this.apiUrl + "/product/" + criterias.category.toLowerCase() + "/filter", httpBody, {headers: httpHeaders});
  }


  getSuggestions(suggestions: any) : Observable<any> {

    let httpHeaders: HttpHeaders = new HttpHeaders();
    httpHeaders = httpHeaders.set("Content-Type", "application/json");

    let httpBody = JSON.stringify(suggestions);
    console.log(httpBody);

    return this.http.post(this.apiUrl + "/product/" + suggestions.category.toLowerCase() + "/suggestions", httpBody, {headers: httpHeaders});
  }


  getProductByCompare(listSku: any, category: any) {

    let httpHeaders: HttpHeaders = new HttpHeaders();
    httpHeaders = httpHeaders.set("Content-Type", "application/json");

    let httpBody = JSON.stringify(listSku);
    console.log(category);

    return this.http.post(this.apiUrl  + "/product/" + category.toLowerCase() + "/compare", httpBody, { headers: httpHeaders});
  }


    getProductPrice(productInfo: any, category: any) {

        let httpHeaders: HttpHeaders = new HttpHeaders();
        httpHeaders = httpHeaders.set("Content-Type", "application/json");

        let httpBody = JSON.stringify(productInfo);

        return this.http.post(this.apiUrl + "/product/" + category.toLowerCase() + "/price", httpBody, {headers: httpHeaders});
    }


    checkProductPrice(productInfo: any) {

        let httpHeaders: HttpHeaders = new HttpHeaders();
        httpHeaders = httpHeaders.set("Content-Type", "application/json");

        let httpBody = JSON.stringify(productInfo);

        return this.http.post(this.apiUrl + "/product/price", httpBody, {headers: httpHeaders});
    }


    checkAllProductsPrice(products: any, user: any)   {

        const httpHeaders = new HttpHeaders({
            'Content-Type': 'application/json',
            'organization': user.org_id,
            'client': user.cust_id,
            'session': user.session_id,
            'currency': "EUR"
        });

        let httpBody = JSON.stringify(products);

        return this.http.post(this.apiUrl + "/product/checker", httpBody, {headers: httpHeaders});
    }



}
