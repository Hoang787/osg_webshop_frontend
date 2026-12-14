

import {Injectable} from '@angular/core';
import {HttpClient, HttpHeaders} from '@angular/common/http';
import {environment} from "../Environments/environment";



@Injectable({
    providedIn: 'root'
})
export class IndustryService {

    private apiUrl: string = environment.apiUrl;

    constructor(private http: HttpClient) {

    }



    getAllIndustry() {

        let httpHeaders: HttpHeaders = new HttpHeaders();
        httpHeaders = httpHeaders.set("Content-Type", "application/json");

        return new Promise((resolve: any, reject: any) => {

            try {

                this.http.get(this.apiUrl + "/industry", {headers: httpHeaders}).subscribe(resp => {
                    resolve(resp);
                });
            } catch (error) {
                reject(error);
            }

        });
    }


    getIndustryByName(industryName: any): Promise<any> {

        let httpHeaders: HttpHeaders = new HttpHeaders();
        httpHeaders = httpHeaders.set("Content-Type", "application/json");

        console.log("proceed");
        return new Promise((resolve: any, reject: any) => {

            try {

                this.http.get(this.apiUrl + "/industry" + "/" + industryName, {headers: httpHeaders}).subscribe(resp => {
                    resolve(resp);
                });
            } catch (error) {
                reject(error);
            }

        });

    }




}
