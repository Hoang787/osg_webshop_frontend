import {HttpClient} from '@angular/common/http';
import {BehaviorSubject, Observable, of} from 'rxjs';
import {Injectable} from '@angular/core';
import {Router} from "@angular/router";

@Injectable({ providedIn: 'root' })
export class SessionAuthService  {

    private readonly SESSION_MS = 24 * 60 * 60 * 1000;  // 1 day
    private logoutTimer: any;

    private loggedUserSubject = new BehaviorSubject<any>(this.getUserFromStorage());
    public loggedUser: Observable<any> = this.loggedUserSubject.asObservable();

    private isAuthenticated: boolean = false;



    constructor(private http: HttpClient, private router: Router) {

    }

    loginUser(user: any): void {
        this.loggedUserSubject.next(user);
        this.isAuthenticated = true;
        this.startSession();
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






    startSession() {
        const expiresAt = Date.now() + this.SESSION_MS;
        localStorage.setItem('expiresAt', String(expiresAt));
        this.scheduleAutoLogout(expiresAt);
    }

    checkSession() {
        const expiresAt = Number(localStorage.getItem('expiresAt'));
        if (!expiresAt) return;

        if (Date.now() >= expiresAt) {
            this.logOut();
        } else {
            this.scheduleAutoLogout(expiresAt);
        }
    }

    private scheduleAutoLogout(expiresAt: number) {
        clearTimeout(this.logoutTimer);
        this.logoutTimer = setTimeout(() => this.logOut(), expiresAt - Date.now());
    }

    logOut() {
        clearTimeout(this.logoutTimer);
        localStorage.removeItem('expiresAt');
        this.logoutUser();
        this.router.navigateByUrl('/home');
    }

}
