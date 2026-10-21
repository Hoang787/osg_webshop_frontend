import { Injectable } from '@angular/core';
import { CanActivate, CanActivateChild, Router } from '@angular/router';
import {SessionAuthService} from './SessionAuthService';



@Injectable({
    providedIn: 'root'
})
export class AuthGuard implements CanActivate, CanActivateChild {
    constructor(private authService: SessionAuthService, private router: Router) {}

    canActivate(): boolean {
        let checkAuth = this.checkAuth();
        if (!checkAuth) {
            this.router.navigate(['/home']);
            return checkAuth;
        } else {
            return checkAuth;
        }
    }

    canActivateChild(): boolean {
        return this.checkAuth();
    }


    // canDeactivate(component: ProfileComponent): boolean {
    //  if (component.hasUnsavedChanges()) {
    //    return window.confirm('You have unsaved changes. Do you really want to leave?');
    //  }
    //    return true;
    // }


    private checkAuth(): boolean {

        let auth: any;

        this.authService.isAuthenticatedUser().subscribe(res => {

            return auth = res;
        })

        console.log(auth);
        return auth;

    }

}
