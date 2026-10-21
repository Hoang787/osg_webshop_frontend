import {Injectable} from '@angular/core';
import {HttpClient, HttpHeaders} from '@angular/common/http';
import {Observable} from 'rxjs';
import {Environment} from "@angular/cli/lib/config/workspace-schema";
import {environment} from "../Environments/environment";

@Injectable({
  providedIn: 'root'
})
export class CategoryService {

  apiUrl = environment.apiUrl;


  constructor(private http: HttpClient) {

  }


  getAllCategories(): Observable<any> {

    const httpHeaders: HttpHeaders = new HttpHeaders();
    httpHeaders.set("Content-Type", "application/json");

    return this.http.get(this.apiUrl  + "/category", { headers: httpHeaders});
  }


  getCategory(categ: any): Observable<any> {

    console.log(categ);
    const httpHeaders: HttpHeaders = new HttpHeaders();
    httpHeaders.set("Content-Type", "application/json");

    return this.http.get(this.apiUrl  + "/category/" + categ, { headers: httpHeaders});
  }


  getSpecsByCategory(categ: any): Observable<any> {

     let httpHeaders: HttpHeaders = new HttpHeaders();
     httpHeaders = httpHeaders.set("Content-Type", "application/json");

     return this.http.get(this.apiUrl +  "/category/specifications/" + categ, { headers: httpHeaders});
  }




}
