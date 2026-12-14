import {Injectable} from '@angular/core';
import {HttpClient, HttpHeaders, HttpParams} from '@angular/common/http';
import {Observable} from 'rxjs';
import {environment} from "../Environments/environment";



@Injectable({
  providedIn: 'root'
})
export class CatalogService {

    apiUrl = environment.apiUrl;


  constructor(private http: HttpClient) {

  }


  getCatalogByCateg(categ: string):  Observable<any> {

    let httpHeaders: HttpHeaders = new HttpHeaders();
    httpHeaders = httpHeaders.set("Content-Type", "application/json");

     return this.http.get(this.apiUrl + "/catalog/" + categ);
  }



    searchCatalogByName(query: string): Observable<any> {
        let params = new HttpParams();
        if (query) params = params.set('search', query);

        console.log(params);

        return this.http.get(this.apiUrl + '/catalog/search/' + query);
    }

}
