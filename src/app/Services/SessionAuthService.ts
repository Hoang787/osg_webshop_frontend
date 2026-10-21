import {HttpClient} from '@angular/common/http';
import {BehaviorSubject, Observable, of} from 'rxjs';
import {Injectable} from '@angular/core';

@Injectable({ providedIn: 'root' })
export class SessionAuthService  {

    private loggedUserSubject = new BehaviorSubject<any>(this.getUserFromStorage());
    public loggedUser: Observable<any> = this.loggedUserSubject.asObservable();

    private isAuthenticated: boolean = false;

    constructor(private http: HttpClient) {}

    loginUser(user: any): void {
        this.loggedUserSubject.next(user);
        this.isAuthenticated = true;
        localStorage.setItem('user', JSON.stringify(user));
        localStorage.setItem('authenticated', JSON.stringify(this.isAuthenticated));
    }

    logoutUser(): void {
        this.loggedUserSubject.next(null);
        localStorage.removeItem('user');
        this.isAuthenticated = false;
        localStorage.setItem('authenticated', JSON.stringify(this.isAuthenticated));
    }

    getCurrentUser(): Observable<any> {

        return this.loggedUser;
    }

    isAuthenticatedUser(): Observable<boolean> {

        console.log(localStorage.getItem('authenticated'));

        if (localStorage.getItem('authenticated') == "true") {

            console.log("Current user is logged in");
            return of(true);
        } else {
            console.log("Current user is not logged");
            return of(false);
        }
    }

    private getUserFromStorage(): any {
        const userString = localStorage.getItem('user');
        try {
            return userString ? JSON.parse(userString) : null;
        } catch (e) {
            return null; // handles corrupted/invalid JSON gracefully
        }
    }

}
