import {Component, OnInit} from '@angular/core';
import {HeaderComponent} from '../Pages/app.component.header';
import {FooterComponent} from '../Pages/app.component.footer';
import {ActivatedRoute, Router} from '@angular/router';
import {CategoryService} from '../Services/CategoryService';
import {Category} from '../Class/Category';
import {CommonModule} from '@angular/common';
import {ProductVisitedService} from '../Services/ProductVisitedService';
import {FiltersService} from "../Services/FiltersService";


@Component({
  imports: [HeaderComponent, FooterComponent, CommonModule],
  selector: 'app-productGeneral',
  standalone: true,
  styleUrl: './app.component.productGeneral.css',
  templateUrl: './app.component.productGeneral.html'
})
export class ProductGeneralComponent implements OnInit {

    categories: Category[] = [];

    constructor(private route: ActivatedRoute, private router: Router, private categoryService: CategoryService, private productVisitedService: ProductVisitedService, private filterService: FiltersService) {
    }


    ngOnInit(): void {
        this.categoryService.getAllCategories().subscribe(listCategories => {

          this.categories = listCategories;
          console.log(this.categories);
        });


        this.productVisitedService.clear();
        this.filterService.clearFiltersSaved();
    }


    productCategory(categ: any) {

       console.log(categ);
       if(categ.category.toLowerCase() !== "Regrinding".toLowerCase() && categ.category.toLowerCase() !== "Cold Forming".toLowerCase()) {
           this.router.navigate(["product", categ.category]);
       }
       else if (categ.category.toLowerCase() == "Regrinding".toLowerCase())
       {
           this.router.navigate(["regrinding"])
       }
       else {
           this.router.navigate(["dies"])
       }
    }

}
