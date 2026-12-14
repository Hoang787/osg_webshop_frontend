import { Routes } from '@angular/router';
import {AuthGuard} from "./Services/AuthGuardService";
import {IndustryComponent} from "./Industry/app.component.industry";


export const routes: Routes = [
    {
        path: 'home',
        loadComponent: () =>
            import('./app.component.home').then(m => m.HomeComponent)
    },
  { path: '', redirectTo: '/home', pathMatch: 'full' },
    {
        path: 'product/:categ',
        loadComponent: () =>
            import('./ProductByCategory/app.component.products').then(m => m.ProductComponent)
    },
    {
        path: 'product/:categ/:id',
        loadComponent: () =>
            import('./ProductDetails/app.component.productDetails').then(m => m.ProductDetailsComponent)
    },
    {
        path: 'product',
        loadComponent: () =>
            import('./ProductsGeneral/app.component.productGeneral').then(m => m.ProductGeneralComponent)
    },
    {
        path: 'industry',
        loadComponent: () =>
            import('./Industry/app.component.domain').then(m => m.DomainComponent)
    },
    {
        path: 'industry/:domain',
        loadComponent: () =>
            import('./Industry/app.component.industry').then(m => m.IndustryComponent)
    },
    {
        path: 'automotive',
        loadComponent: () =>
            import('./Industry/app.component.industry').then(m => m.IndustryComponent)
    },
    {
        path: 'map',
        loadComponent: () =>
            import('./OSGMapSite/app.component.mapsite').then(m => m.MapSiteComponent)
    },
    {
        path: 'factory',
        loadComponent: () =>
            import('./OSGFactory/app.component.factory').then(m => m.FactoryComponent)
    },
    {
        path: 'factory/:country',
        loadComponent: () =>
            import('./OSGFactory/app.component.factory').then(m => m.FactoryComponent)
    },
    {
        path: 'history',
        loadComponent: () =>
            import('./OSGCompany/app.component.company').then(m => m.CompanyComponent)
    },
    {
        path: 'newproduct',
        loadComponent: () =>
            import('./News/app.component.newproduct').then(m => m.NewProductComponent)
    },
    {
        path: 'news',
        loadComponent: () =>
            import('./News/app.component.news').then(m => m.NewsComponent)
    },
    {
        path: 'eventdetails',
        loadComponent: () =>
            import('./Events/app.component.eventdetails').then(m => m.EventDetailsComponent)
    },
    {
        path: 'privacy',
        loadComponent: () =>
            import('./Privacy/app.component.privacy').then(m => m.PrivacyComponent)
    },
    {
        path: 'aboutOSG',
        loadComponent: () =>
            import('./AboutOSG/app.component.aboutOSG').then(m => m.AboutOSGComponent)
    },
    {
        path: 'contact',
        loadComponent: () =>
            import('./Customer_Services/app.component.contact').then(m => m.ContactComponent)
    },
    {
        path: 'groupmembers',
        loadComponent: () =>
            import('./Group_Members/app.component.groupmembers').then(m => m.GroupMembersComponent)
    },
    {
        path: 'members',
        loadComponent: () =>
            import('./Member/app.component.member').then(m => m.MemberComponent)
    },
    {
        path: 'members/:member',
        loadComponent: () =>
            import('./Member/app.component.member').then(m => m.MemberComponent)
    },
    {
        path: 'catalogs',
        loadComponent: () =>
            import('./Catalogs/app.component.catalog').then(m => m.CatalogComponent)
    },
    {
        path: 'catalogs/:category',
        loadComponent: () =>
            import('./Catalogs/app.component.catalog').then(m => m.CatalogComponent)
    },
    {
        path: 'regrinding',
        loadComponent: () =>
        import('./Regrinding/app.component.regrinding').then(m => m.RegrindingComponent)
    },
    {
        path: 'regrinding/contact',
        loadComponent: () =>
            import('./RegrindingContact/app.component.regrindcontact').then(m => m.RegrindingContactComponent)
    },
    {
        path: 'dies',
        loadComponent: () =>
            import('./Dies/app.component.dies').then(m => m.DiesComponent)
    },
    {
        path: 'careers',
        loadComponent: () =>
            import('./Careers/app.component.careers').then(m => m.CareersComponent)
    },
    {
        path: 'careers/offer/:id',
        loadComponent: () =>
            import('./JobOffer/app.component.offer').then(m => m.OfferComponent)
    },
    {
        path: 'benefits',
        loadComponent: () =>
            import('./Benefits/app.component.benefits').then(m => m.BenefitsComponent)
    },
    {
        path: 'profile',
        canActivate: [AuthGuard],
        loadComponent: () =>
            import('./Profile/app.component.profile').then(m => m.ProfileComponent)
    },
    {
        path: 'profile/:tab',
        canActivate: [AuthGuard],
        loadComponent: () =>
            import('./Profile/app.component.profile').then(m => m.ProfileComponent)
    },
    { path: 'cart',
        canActivate: [AuthGuard],
        loadComponent: () =>
            import('./Chart/app.component.chart').then(m => m.ChartComponent)
    }

];
