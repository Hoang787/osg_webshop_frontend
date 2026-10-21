import {Component, ElementRef, HostListener, OnInit, signal, ViewChild, viewChild} from '@angular/core';
import {PaginatorModule, PaginatorState} from 'primeng/paginator';
import {CommonModule, DecimalPipe, NgForOf} from '@angular/common';
import {MatButtonModule} from '@angular/material/button';
import {
    ActivatedRoute,
    Router
} from '@angular/router';
import {MatSelectModule} from '@angular/material/select';
import {FormControl, FormsModule, ReactiveFormsModule} from '@angular/forms';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MultiSelect} from 'primeng/multiselect';
import {Chip} from 'primeng/chip';
import {HeaderComponent} from '../Pages/app.component.header';
import {FooterComponent} from '../Pages/app.component.footer';
import {ScrollTop} from 'primeng/scrolltop';
import {ProductService} from '../Services/ProductService';
import {CategoryService} from '../Services/CategoryService';
import {Filter_Selected} from '../Class/Filter_Selected';
import {Filter_Selected_Categ} from '../Class/Filter_Selected_Categ';
import {Category} from '../Class/Category';
import {ProductVisitedService} from '../Services/ProductVisitedService';
import {ProgressSpinner} from 'primeng/progressspinner';
import {AutoComplete, AutoCompleteCompleteEvent} from 'primeng/autocomplete';
import {Popover, PopoverModule} from 'primeng/popover';
import {InputText, InputTextModule} from 'primeng/inputtext';
import {FiltersService} from '../Services/FiltersService';
import {Message} from 'primeng/message';
import {MessageService} from 'primeng/api';
import {DataView, DataViewModule} from 'primeng/dataview';
import {SelectButtonModule} from 'primeng/selectbutton';
import {Select} from 'primeng/select';
import {ToggleSwitch} from 'primeng/toggleswitch';
import {RadioButton} from 'primeng/radiobutton';
import {Checkbox} from 'primeng/checkbox';
import {ToggleButtonModule} from 'primeng/togglebutton';
import {Card} from 'primeng/card';
import {Button} from 'primeng/button';
import {Dialog} from 'primeng/dialog';
import {CompareService} from '../Services/CompareService';
import {environment} from "../Environments/environment";
import {Specification} from "../Class/Specification";
import {Product} from "../Class/Product";




@Component({
    imports: [PaginatorModule, CommonModule, MatButtonModule, HeaderComponent, FooterComponent, MatFormFieldModule, MatSelectModule, ReactiveFormsModule, FormsModule, ScrollTop, Chip, ProgressSpinner, Popover, InputTextModule, Message, DataViewModule, SelectButtonModule, PopoverModule, Select, Checkbox, ToggleButtonModule, Card, Dialog, Button],
    selector: 'app-product',
    standalone: true,
    styleUrl: './app.component.products.css',
    templateUrl: './app.component.products.html',
    providers: [MessageService]
})
export class ProductComponent implements OnInit {

    @ViewChild("filterContent") menuFilter!: ElementRef;
    @ViewChild("pop") pop!: Popover;
    @ViewChild("inputHoleDepth") inputHoleDepth! : ElementRef;
    @ViewChild("ms") multiSelect! : ElementRef;
    @ViewChild("features") features! : Popover;

    mediaUrl = environment.mediaUrl;
    category!: Category;
    categories: Category[] = [];
    categ: string = '';
    productIdsCopmpiere: any[] = [];
    currentPage: number = 0;
    rows: number = 100;
    totalRecords: number = 0;
    tableProducts: any[] = [];
    filtersSelected: Filter_Selected[] = [];
    filtersSelectedCateg: any;


    currentUrlArray: string[] = [];
    currentUrl: string = '';

    visible: boolean = true;
    listFilters: any;
    listFiltersByCriterias: any;

    productsVisited: any[] = [];
    loading = false;

    criteriaSelected: any;
    orderCriterias: any[] = [];
    holeDepth!: any;
    holeDepthFormat: boolean = false;

    options: any[] = ['list', 'grid'];
    layout: any = "list";

    selectedProduct: any;
    listSkuToCompare: any[] = [];
    productsToCompare: any;
    productsCompare: any;
    criteriasToCompare: any;
    compareProducts: any = false;
    dialogCompare: any = false;


    constructor(private route: ActivatedRoute, private router: Router, private productService: ProductService, private categoryService: CategoryService, private decimalPipe: DecimalPipe,
                private productVisitedService: ProductVisitedService, private element: ElementRef, private filtersService: FiltersService,  private messageService: MessageService, private compareService: CompareService) {
    }

    ngOnInit(): void {

        this.categ = this.route.snapshot.paramMap.get('categ')!;

        this.loading = true;
        console.log(this.categ);
        this.getCategory(this.categ);
        this.getRouteName();
        this.categ = this.categ[0].toUpperCase() + this.categ.slice(1);
        this.filtersSelectedCateg = new Filter_Selected_Categ(this.categ, this.currentPage, this.rows);
        this.listFilters = null;

        if(this.filtersService.isSaved()) {

            this.listFilters = this.filtersService.getFilterSelected();

            console.log(this.listFilters);

            for(let filt of this.listFilters) {
                let multiselect = document.getElementById(filt.id) as HTMLElement;
                console.log(multiselect);1
            }

            this.filterAfterDetails();
            console.log(this.listFilters);
        }
        else
        {
            this.productService.getFilters(this.categ).subscribe(data => {
                this.listFilters = data;
                this.listFilters = this.filtersService.getFiltersByCateg(this.listFilters);
            });

            this.productService.getProducts(this.categ).subscribe(products => {
                this.tableProducts = products.list_products;
                this.totalRecords = products.countByCategory;

                if (this.categ.toLowerCase() !== "Gauges".toLowerCase()) {
                    for (let product of this.tableProducts) {
                        if( product.materials.material_name &&  product.materials.material_name.length > 0) {
                            product.materials.material_name = product.materials.material_name.split(',');
                        }
                    }
                }

                this.loading = false;

                console.log(this.listFilters);
                console.log(this.tableProducts);
            });
        }


    }


    getRouteName(): void {
        this.currentUrl = this.route.snapshot.url.join('/');
        this.currentUrlArray = this.currentUrl.split('/');
        console.log(this.currentUrlArray);
    }


    getCategory(categ: any): void {
        this.categoryService.getCategory(categ).subscribe(category => {
            this.category = category;
            console.log(this.category.category);
        })
    }

    getAllCategories(): void {
        this.categoryService.getAllCategories().subscribe(data => {
            this.categories = data;
            console.log(this.categories);
        })
    }


    navigateToCateg(categ: any) {

        console.log(categ);
        this.router.navigate(["product", categ.category]).then(() => {
            window.location.reload();
        });
    }


    filterAfterDetails() {

        console.log(this.filtersSelectedCateg);
        this.filtersSelected = [];
        console.log(this.listFilters);

        for(let filter of this.listFilters) {


            if((filter.name.toLowerCase() == "Material".toLowerCase() || filter.name.toLowerCase() == "Type Tap".toLowerCase() || filter.name.toLowerCase() == "Hole Type Application".toLowerCase()) && (filter.selected)) {

                let filter_selected: Filter_Selected = new Filter_Selected("OSG", []);
                filter_selected.name = filter.name;

                filter_selected.filterSelected.push(filter.selected.name);

                this.filtersSelected.push(filter_selected);
            }


            if((filter.name.toLowerCase() !== "Material".toLowerCase() && filter.name.toLowerCase() !== "Type Tap".toLowerCase() && filter.name.toLowerCase() !== "Hole Type Application".toLowerCase()) && (filter.selected)) {

                let filter_selected: Filter_Selected = new Filter_Selected("OSG", []);
                filter_selected.name = filter.name;

                filter_selected.filterSelected.push(filter.selected);

                this.filtersSelected.push(filter_selected);
            }


            if(filter.name.toLowerCase() == "Hole Depth".toLowerCase()) {

                let filter_selected: Filter_Selected = new Filter_Selected("OSG", []);
                filter_selected.name = filter.name;

                if(this.holeDepth && this.holeDepth !== "") {
                    filter_selected.filterSelected.push(this.holeDepth.toString());
                } else {
                    console.log("Hole Depth selected");
                    filter_selected.filterSelected = [];
                }

                this.filtersSelected.push(filter_selected);
            }

            this.filtersSelectedCateg.filters_Selected = this.filtersSelected;
            console.log(this.filtersSelectedCateg);
        }


        this.loading = true;

        console.log(this.filtersSelectedCateg);

        this.productService.getProductByFilters(this.filtersSelectedCateg).subscribe(products => {
            this.tableProducts = products.list_products;
            this.totalRecords = products.countByCategory;

            for(let product of this.tableProducts) {
                if(product.materials.material_name != null &&  product.materials.material_name.length > 0) {
                    product.materials.material_name = product.materials.material_name.split(',');
                }
            }

            this.loading = false;

            console.log(this.totalRecords);
            console.log(this.tableProducts);

        })
    }


    filterProducts(filterSelect: MultiSelect) {

        this.filtersSelected = [];
        console.log(filterSelect);

        if(filterSelect.name && filterSelect.name.toLowerCase() !== "Hole Depth".toLowerCase()) {

        }
        else {

            let regexp = /^[0-9]{1,3}(\.[0-9]{0,2})?$/;
            console.log(this.holeDepth);
            console.log(regexp.test(this.holeDepth));

            this.holeDepth = this.decimalPipe.transform(this.holeDepth, '1.0-2');
            this.pop.hide();

        }

        console.log(filterSelect);

        for(let filter of this.listFilters) {


            if((filter.name.toLowerCase() == "Material".toLowerCase() || filter.name.toLowerCase() == "Type Tap".toLowerCase() || filter.name.toLowerCase() == "Hole Type Application".toLowerCase())  && (filter.selected)) {

                console.log(filter);

                let filter_selected: Filter_Selected = new Filter_Selected("OSG", []);
                filter_selected.name = filter.name;


                filter_selected.filterSelected.push(filter.selected.name);

                this.filtersSelected.push(filter_selected);
            }

            if((filter.name.toLowerCase() !== "Material".toLowerCase() && filter.name.toLowerCase() !== "Type Tap".toLowerCase() && filter.name.toLowerCase() !== "Hole Type Application".toLowerCase()) && (filter.selected)) {

                console.log(filter);

                let filter_selected: Filter_Selected = new Filter_Selected("OSG", []);
                filter_selected.name = filter.name;

                filter_selected.filterSelected.push(filter.selected);

                this.filtersSelected.push(filter_selected);
            }

            if(filter.name.toLowerCase() == "Hole Depth".toLowerCase()) {

                let filter_selected: Filter_Selected = new Filter_Selected("OSG", []);
                filter_selected.name = filter.name;

                if(this.holeDepth) {
                    console.log("Has value", this.holeDepth);
                    filter_selected.filterSelected.push(this.holeDepth.toString());
                } else {
                    console.log("No value");
                    filter_selected.filterSelected = [];
                }

                this.filtersSelected.push(filter_selected);
            }

            this.filtersSelectedCateg.filters_Selected = this.filtersSelected;
        }

        this.loading = true;

        console.log(this.filtersSelectedCateg);
        this.getFiltersBySelected(this.filtersSelectedCateg);

        this.productService.getProductByFilters(this.filtersSelectedCateg).subscribe(products => {
            this.tableProducts = products.list_products;
            this.totalRecords = products.countByCategory;

            for(let product of this.tableProducts) {
                if( product.materials.material_name &&  product.materials.material_name.length > 0) {
                    product.materials.material_name = product.materials.material_name.split(',');
                }
            }

            this.loading = false;

            console.log(this.totalRecords);
            console.log(this.tableProducts);

        });
    }



    getFiltersBySelected(filtersSelectByUser: any): void {

        this.productService.getFiltersByCriterias(filtersSelectByUser).subscribe(data =>  {

            this.listFiltersByCriterias = data;

            console.log(this.listFilters);
            console.log(this.listFiltersByCriterias);

            for(let actualFilter of this.listFilters) {

                for(let newFilter of this.listFiltersByCriterias) {

                    if (actualFilter.name.toLowerCase() == newFilter.name.toLowerCase()) {
                        actualFilter.options = newFilter.options;
                        console.log(this.listFilters);
                    }
                }
            }

            this.listFilters = this.filtersService.getFiltersByCateg(this.listFilters);
            console.log(this.listFilters);
        });

    }


    onPageChange(event: PaginatorState) {


        this.currentPage = event.page ?? 0;
        console.log(this.currentPage);
        console.log(this.filtersSelectedCateg);
        this.rows = event.rows ?? 100;


        this.filtersSelectedCateg.currentPage = this.currentPage;
        this.filtersSelectedCateg.size = this.rows;


        this.getFiltersBySelected(this.filtersSelectedCateg);

        this.productService.getProductByFilters(this.filtersSelectedCateg).subscribe(productsByPage => {
                this.tableProducts = [];
                this.tableProducts = productsByPage.list_products;
                this.totalRecords = productsByPage.countByCategory;

                for(let product of this.tableProducts) {
                    if(product.materials.material_name && product.materials.material_name.length > 0) {
                        product.materials.material_name = product.materials.material_name.split(',');
                    }
                }

                window.scroll({
                    top: 0,
                    left: 0,
                });
                console.log(this.tableProducts);
            }
        );
    }


    navigateTo(path:any) {

        let relativeRoute: any = this.route.snapshot.url;
        let currentRoute: any = "";
        let index: any = 0;

        while(relativeRoute[index].path != path) {
            console.log(relativeRoute[index].path);
            currentRoute += relativeRoute[index].path + "/";
            index++;
        }

        currentRoute += path;

        this.router.navigate([currentRoute]).then();
    }


    @HostListener('document:scroll', ['$event'])
    pageScroll(e: any) {
        if (window.scrollY > 500) {
            this.menuFilter.nativeElement.style.position = 'sticky';
            this.menuFilter.nativeElement.style.top = 0;
            this.menuFilter.nativeElement.style.setProperty('z-index', 100);
        }
    }



    toggleDrawer() {
        this.visible = !this.visible;
    }


    displayFeatures(event: any, product: any) {
        console.log(event);
        console.log(product);

        this.selectedProduct = product;
        console.log(this.selectedProduct);

        if(this.selectedProduct == null) {
            this.features.hide();

        } else {
            this.features.show(event);
        }
    }


    hideFeatures() {
        this.features.hide();
    }



    removeFilter(filter: any, opt: any) {


        if(filter.name == "Material" || filter.name == "Type Tap" || filter.name == "Hole Type Application") {

            console.log(this.listFilters);
            console.log(opt);

            for (let filterSpec of this.listFilters) {
                if (filterSpec.name === filter.name) {
                    filterSpec.selected = null;
                }
            };

            console.log(filter);
            console.log(this.filtersSelectedCateg.filters_Selected);

            for(let option of this.filtersSelectedCateg.filters_Selected) {
                if(option.name === filter.name) {
                    option.filterSelected = [];
                }
            }

        } else {

            console.log(this.listFilters);
            for (let filterSpec of this.listFilters) {
                if (filterSpec.name === filter.name) {
                    filterSpec.selected = null;
                }
            };

            console.log(filter);
            console.log(this.filtersSelectedCateg);
            for (let option of this.filtersSelectedCateg.filters_Selected) {
                if (option.name === filter.name) {
                    option.filterSelected = [];
                }
            };
        }

        this.markedSelected(filter);
        this.loading = true;
        console.log(this.filtersSelectedCateg);

        this.getFiltersBySelected(this.filtersSelectedCateg);

        this.productService.getProductByFilters(this.filtersSelectedCateg).subscribe(productsByPage => {
            this.tableProducts = [];
            this.tableProducts = productsByPage.list_products;
            this.totalRecords = productsByPage.countByCategory;

            for(let product of this.tableProducts) {
                if(product.materials.material_name && product.materials.material_name.length > 0) {
                    product.materials.material_name = product.materials.material_name.split(',');
                }

            }

            console.log(this.tableProducts);
            this.loading = false;

        });

    }


    productDetails(product: any) {

        console.log(this.listFilters);
        this.filtersService.saveFilterSelected(this.listFilters);

        console.log(product);
        console.log(this.filtersService.getFilterSelected());
        console.log(this.productsVisited);

        let spec: Specification = new Specification("OSG", "product_visited");
        let productVisited: Product = new Product(product.sku, product.name, product.images.product_images_file_path[0], spec);

        this.productVisitedService.save(productVisited);

        this.router.navigate([product.sku], { relativeTo : this.route });
    }


    markedSelected(filter: any) {

        console.log(filter);
        let multiselect = document.getElementById(filter.id) as HTMLElement;
        console.log(multiselect);

        if(filter?.selected) {

            console.log(multiselect);

            multiselect?.style.setProperty("background-color", "#00559d");
            const label = multiselect?.querySelector<HTMLElement>(".p-select-label");
            label?.style.setProperty("color", "white");


        } else {
            multiselect?.style.setProperty("background-color", "#ffffff");
            const label = multiselect?.querySelector<HTMLElement>(".p-select-label");
            label?.style.setProperty("color", "#475569");

        }
    }

    search(event: AutoCompleteCompleteEvent) {
        console.log(event);

        this.orderCriterias = [
            "Material",
            "Family",
            "Price Low To High",
            "Price High To Low",
            "Review"
        ];
    }

    togglePopUp(event: any) {
        this.holeDepthFormat = false;
        this.pop.toggle(event);
    }

    checkedProduct(product: any) {
        console.log(product.sku);

        if(this.listSkuToCompare.findIndex(p => p == product.sku) == -1) {
            this.listSkuToCompare.push(product.sku);
        } else {
            this.listSkuToCompare = this.listSkuToCompare.filter(p => p !== product.sku);
        }

        console.log(this.listSkuToCompare);
    }

    showDialogCompare() {

        if(this.listSkuToCompare.length <= 3 && this.listSkuToCompare.length > 1) {

            this.productService.getProductByCompare(this.listSkuToCompare, this.category.category).subscribe(data => {

                this.productsCompare = data;
                console.log(this.productsCompare);

                this.compareService.setCriteriasToCompare(this.productsCompare, this.category.category);
                this.productsToCompare = this.compareService.getListProducts();
                this.criteriasToCompare = this.compareService.getCriterias(this.category.category);

                console.log(this.productsToCompare);
                console.log(this.criteriasToCompare);

            });

            this.dialogCompare = true;
        } else {
            return;
        }

    }

    closeCard() {
        this.compareProducts = false;
    }

}
