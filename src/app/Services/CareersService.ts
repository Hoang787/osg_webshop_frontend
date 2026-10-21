

import {Injectable} from '@angular/core';
import {HttpClient, HttpHeaders} from '@angular/common/http';
import {environment} from "../Environments/environment";



@Injectable({
    providedIn: 'root'
})
export class CareerService {


    apiUrl = environment.apiUrl;


    constructor(private http: HttpClient) {

    }


    getCareer(company: string): Promise<any> {

        const httpHeaders: HttpHeaders = new HttpHeaders();
        httpHeaders.set("Content-Type", "application/json");

        return new Promise((resolve: any, reject: any) => {

            try {

                this.http.get(this.apiUrl + "/career/" + company.toLowerCase(), {headers: httpHeaders}).subscribe(resp => {
                    resolve(resp);
                });
            } catch (error) {
                reject(error);
            }
        });

    }


    getOfferById(id: string): Promise<any> {

        const httpHeaders: HttpHeaders = new HttpHeaders();
        httpHeaders.set("Content-Type", "application/json");

        return new Promise((resolve: any, reject: any) => {

            try {

                this.http.get(this.apiUrl + "/offer/" + id, {headers: httpHeaders}).subscribe(resp => {
                    resolve(resp);
                });
            } catch (error) {
                reject(error);
            }
        });

    }

}
