import {Injectable} from '@angular/core';
import {HttpClient, HttpHeaders} from '@angular/common/http';
import {Observable} from 'rxjs';
import {environment} from "../Environments/environment";


@Injectable({
  providedIn: 'root'
})
export class FactoriesService {

  apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {

  }


  getAllCountries(): Observable<any> {

    const httpHeaders: HttpHeaders = new HttpHeaders();
    httpHeaders.set("Content-Type", "application/json");

    return this.http.get(this.apiUrl + "/factories", { headers: httpHeaders});
  }



    getAllMembers() {

        let httpHeaders: HttpHeaders = new HttpHeaders();
        httpHeaders = httpHeaders.set("Content-Type", "application/json");

        return new Promise((resolve: any, reject: any) => {

            try {

                this.http.get(this.apiUrl + "/member", {headers: httpHeaders}).subscribe(resp => {
                    resolve(resp);
                });
            } catch (error) {
                reject(error);
            }

        });
    }

}
