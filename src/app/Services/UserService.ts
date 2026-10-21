import {HttpClient, HttpHeaders, HttpParams} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {Observable} from 'rxjs';
import {environment} from "../Environments/environment";


@Injectable({
    providedIn: 'root'
})
export class UserService {

    private apiUrl: string = environment.apiUrl;

    private headers: any = {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    };


    constructor(private http: HttpClient) {
    }



    loginToGetToken(user: any): Observable<any> {

        console.log(this.headers);
        return this.http.post<any>(this.apiUrl + "/user/login", user, this.headers);
    }


    confirmLangguage(selectedLanguage: any) {

        return this.http.post<any>(this.apiUrl + "/home/language", selectedLanguage, this.headers );
    }


    getProfile(user: any) {

        let userInfo = {
            cust_id: user.cust_id,
            session_id: user.session_id
        }

        let httpBody = JSON.stringify(userInfo);

        console.log(httpBody);

        return this.http.post(this.apiUrl + "/user/profile", httpBody, {headers: this.headers});
    }




    getOrders(userInfo: any): Observable<any> {

        let httpBody = JSON.stringify(userInfo);

        console.log(httpBody);

        return this.http.post(this.apiUrl + "/user/orders", httpBody, {headers: this.headers});
    }



    getDeliveries(deliveryInfo: any):  Observable<any> {

        let httpBody = JSON.stringify(deliveryInfo);

        console.log(httpBody);

        return this.http.post(this.apiUrl + "/user/delivery", httpBody, {headers: this.headers});

    }


    getDiscounts(discountInfo: any):  Observable<any> {

        let httpBody = JSON.stringify(discountInfo);

        return this.http.post(this.apiUrl + "/user/discounts", httpBody , {headers: this.headers});
    }


    getInvoices(invoiceInfo: any): Observable<any> {

        let httpBody = JSON.stringify(invoiceInfo);

        return  this.http.post(this.apiUrl + "/user/invoices", httpBody, {headers: this.headers});
    }


    getBackOrders(backOrderInfo: any) :Observable<any> {

        let httpBody = JSON.stringify(backOrderInfo);

        return this.http.post(this.apiUrl + "/user/backorders", httpBody, {headers: this.headers});
    }


    getOffers(offerInfo:any):   Observable<any> {

        let httpBody = JSON.stringify(offerInfo);

        return this.http.post(this.apiUrl + "/user/offers", httpBody, {headers: this.headers});
    }


    getAddress(addressInfo:any):   Observable<any> {

        let httpBody = JSON.stringify(addressInfo);

        return this.http.post(this.apiUrl + "/user/customer", httpBody, {headers: this.headers});
    }


    downloadInvoicePdf(userOrder: any): Observable<Blob> {

        console.log(userOrder);
        let httpBody = JSON.stringify(userOrder);

        // return this.http.post(this.apiUrl + "/reports/generatePdf", httpBody, {headers: this.headers,  responseType: 'blob'});

        return this.http.post(this.apiUrl + "/user/orderPdf", httpBody, {headers: this.headers, responseType: 'blob'});
    }


    modifyAddress(userAddress: any):  Observable<any> {
        console.log(userAddress);

        let httpBody = JSON.stringify(userAddress);

        return this.http.post(this.apiUrl + "/user/modifyAddress", httpBody, {headers: this.headers});
    }


    createModifyAddress(userAddress: any):  Observable<any> {
        console.log(userAddress);

        let httpBody = JSON.stringify(userAddress);

        return this.http.post(this.apiUrl + "/user/createModifyAddress", httpBody, {headers: this.headers});
    }


    deleteAddress(userAddress: any):  Observable<any> {
        console.log(userAddress);

        let httpBody = JSON.stringify(userAddress);

        return this.http.post(this.apiUrl + "/user/deleteAddress", httpBody, {headers: this.headers});
    }


    getConsignmentStock(userInfo: any):   Observable<any> {

        console.log(userInfo);
        let httpBody = JSON.stringify(userInfo);

        return this.http.post(this.apiUrl + "/user/consignment", httpBody, {headers: this.headers});
    }

    getOrderInfo(sessionId: any, orderId: any): Observable<any> {

        let queryParams = new HttpParams()
            .set('sessionId', sessionId)
            .set('orderId', orderId);


        return this.http.get(this.apiUrl + "/user/orderInfo", {params: queryParams});
    }


    getshipmentInfo(sessionId: any, shipmentId: any): Observable<any> {

        let queryParams = new HttpParams()
            .set('sessionId', sessionId)
            .set('shipmentId', shipmentId);

        console.log(shipmentId);
        return this.http.get(this.apiUrl + "/user/shipmentInfo", {params: queryParams});
    }


    getInvoiceInfo(sessionId: any, invoiceId: any): Observable<any> {

        let queryParams = new HttpParams()
            .set('sessionId', sessionId)
            .set('invoiceId', invoiceId);

        console.log(invoiceId);
        return this.http.get(this.apiUrl + "/user/invoiceInfo", {params: queryParams});
    }


    getCountryLanguage(): Observable<any> {

        return this.http.get(this.apiUrl + "/user/country");
    }
}
