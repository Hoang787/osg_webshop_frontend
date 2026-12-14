import {Injectable} from '@angular/core';
import {Observable} from 'rxjs';
import {HttpClient, HttpHeaders} from '@angular/common/http';


@Injectable({ providedIn: 'root' })
export class ContactService {


    private apiUrl: string = "http://localhost:8080/osgwebshop/";

    constructor(private http: HttpClient) {

    }


    sendMailToCS(contactFormValue: any, token: any): Observable<any> {

        const httpHeaders = new HttpHeaders({
            'Content-Type': 'application/json',
            'X-Captcha-Token': token
        });

        let httpBody = JSON.stringify(contactFormValue);

        return this.http.post(this.apiUrl  + "mail/sendMail", httpBody, { headers: httpHeaders});
    }

}
