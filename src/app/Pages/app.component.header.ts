
import {Component, effect, EventEmitter, OnInit, Output, ViewChild} from '@angular/core';
import {Router, RouterLink, RouterLinkActive} from '@angular/router';
import {CommonModule} from '@angular/common';
import {FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators} from '@angular/forms';
import {Select} from 'primeng/select';
import {Dialog} from 'primeng/dialog';
import {TieredMenu, TieredMenuModule} from 'primeng/tieredmenu';
import {MenuItem} from 'primeng/api';
import {TranslatePipe, TranslateService} from '@ngx-translate/core';
import {AutoComplete, AutoCompleteCompleteEvent} from 'primeng/autocomplete';
import {ProductService} from '../Services/ProductService';
import {Filter_Selected_Categ} from '../Class/Filter_Selected_Categ';
import {Filter_Selected} from '../Class/Filter_Selected';
import {ProductVisitedService} from '../Services/ProductVisitedService';
import {Popover} from 'primeng/popover';
import { AvatarModule } from 'primeng/avatar';
import { ButtonModule } from 'primeng/button';
import { MegaMenuModule } from 'primeng/megamenu';
import { RippleModule } from 'primeng/ripple';
import {Drawer, DrawerModule} from 'primeng/drawer';
import {Divider} from 'primeng/divider';
import {Menu} from 'primeng/menu';
import {UserService} from '../Services/UserService';
import {UserToken} from '../Class/UserToken';
import {SessionAuthService} from '../Services/SessionAuthService';
import {environment} from "../Environments/environment";
import {CartService} from "../Services/CartService";
import {DataService} from "../Services/DataService";



@Component({
    imports: [CommonModule, RouterLink, ReactiveFormsModule, Select, FormsModule, Dialog, AutoComplete, Popover, AvatarModule, ButtonModule, MegaMenuModule, DrawerModule, RippleModule, TieredMenuModule, Menu],
    selector: 'app-header',
    standalone: true,
    styleUrl: './app.component.header.css',
    templateUrl: './app.component.header.html'
})
export class HeaderComponent implements OnInit {

    @Output()
    toShowDialog = new EventEmitter<any>();

    @ViewChild('pop') pop!: Popover;
    @ViewChild('drawerRef') drawerRef!: Drawer;

    mediaUrl = environment.mediaUrl;
    visibleDialog: boolean = false;
    visible:  boolean = false;
    visibleDrawer: boolean = false;
    selectedProduct: any;
    suggestionsProduct: any[] = [];
    menu: any[] | undefined;
    menuSecond!: any[];

    countries: any[] | undefined;
    selectedCountry: any = {
        name: 'Belgium', code: 'be'
    }

    menuOptionsMobile: MenuItem[] | undefined;
    menuLanguages: MenuItem[] | undefined;

    user!: any;
    credential: UserToken = new UserToken();
    loginForm!: FormGroup;
    loginError: any;
    isAuthenticated: boolean = false;

    totalItems?: number;

    constructor(private translateService: TranslateService, private productServices: ProductService, private router: Router, private formBuilder: FormBuilder, private dataServices: DataService,
                private productVisitedService: ProductVisitedService, private userService: UserService, private authService: SessionAuthService, private cartService: CartService) {

        effect(() => {
            this.totalItems = this.cartService.totalsItems();
            console.log('effect called for CountSignal ', this.totalItems);
        });

    }

    ngOnInit(): void {

        this.countries = [
            {name: 'Belgium', code: 'be'},
            {name: 'French', code: 'fr'},
            {name: 'Germany', code: 'de'},
            {name: 'Netherlands', code: 'nl'},
            {name: 'United Kingdom', code: 'gb'},
            {name: 'Italy', code: 'it'},
            {name: 'Portugal', code: 'pt'},
            {name: 'Spain', code: 'es'},
            {name: 'Switzerland', code: 'ch'},
            {name: 'Denmark', code: 'dk'},
            {name: 'Austria', code: 'at'},
            {name: 'Romania', code: 'ro'},
            {name: 'Irland', code: 'ie'},
            {name: 'Sweden', code: 'se'},
            {name: 'Turkey', code: 'tr'},
            {name: 'South Africa', code: 'za'}
        ];

        this.menu = [
            {
                id: 1,
                label: 'Products',
                routerLink: '/product',
                items: [
                    {
                        label: 'Taps',
                        description: "Cutting &amp; forming taps for every thread",
                        img: 'assets/img/p-taps.png',
                        routerLink: 'product/taps'
                    },
                    {
                        label: 'Drills',
                        description: "Carbide, HSS and coolant-through drills",
                        img: 'assets/img/p-drills.png',
                        routerLink: 'product/drills'
                    },
                    {
                        label: 'EndMills',
                        description: "Roughing, finishing and high-feed",
                        img: 'assets/img/p-enddrills.png',
                        routerLink: 'product/endmills'
                    },
                    {
                        label: 'Reamers',
                        description: "Precision hole finishing",
                        img: 'assets/img/p-reamers.png',
                        routerLink: 'product/reamers'
                    },
                    {
                        label: 'Indexables',
                        description: "Inserts and tool bodies",
                        img: 'assets/img/p-indexables.png',
                        routerLink: 'product/indexables'
                    },
                    {
                        label: 'Gauges',
                        description: "Thread and plug gauges",
                        img: 'assets/img/p-gauges.png',
                        routerLink: 'product/gauges'
                    },
                    {
                        label: 'Cold Forming',
                        description: "Rolling dies and forming tools",
                        img: 'assets/img/dies.png',
                        routerLink: 'dies'
                    },
                    {
                        label: 'Regrinding',
                        description: "Restore tools to original performance",
                        img: 'assets/img/regrinding.png',
                        routerLink: 'regrinding'
                    }
                ]
            },
            {
                id: 2,
                label: 'Literature',
                routerLink: '/catalogs',
                items: [
                    {
                        label: 'Taps',
                        routerLink: 'catalogs/taps'
                    },
                    {
                        label: 'Drills',
                        routerLink: 'catalogs/drills'
                    },
                    {
                        label: 'EndMills',
                        routerLink: 'catalogs/mills'
                    }
                    , {
                        label: 'Threads',
                        routerLink: 'catalogs/threads'
                    },
                    {
                        label: 'Indexables',
                        routerLink: 'catalogs/indexables'
                    },
                    {
                        label: 'Reamers',
                        routerLink: 'catalogs/reamers'
                    },
                    {
                        label: 'Gauges',
                        routerLink: 'catalogs/gauges'
                    },
                    {
                        label: 'Rolling dies',
                        routerLink: 'catalogs/dies'
                    },
                    {
                        label: 'Regrinding',
                        routerLink: 'catalogs/regrinding'
                    }
                ]
            },
            {
                id: 3,
                label: 'Industries',
                routerLink: '/industry',
                items: [
                    {
                        label: 'Automotive',
                        img: 'assets/img/autoMenu.jpg',
                        routerLink: 'industry/automotive'
                    },
                    {
                        label: 'Die and Mold',
                        img: 'assets/img/moldMenu.jpg',
                        routerLink: 'industry/mold & die'
                    },
                    {
                        label: 'Aerospace',
                        img: 'assets/img/avionMenu.jpg',
                        routerLink: 'industry/aerospace'
                    },
                    {
                        label: 'Energy',
                        img: 'assets/img/energyMenu.jpg',
                        routerLink: 'industry/energy'
                    },
                    {
                        label: 'Medical',
                        img: 'assets/img/hospitalMenu.jpg',
                        routerLink: 'industry/medical'
                    },
                    {
                        label: 'Heavy Industry',
                        img: 'assets/img/heavyMenu.jpg',
                        routerLink: 'industry/heavy industry'
                    }
                ]
            },
            {
                id: 4,
                label: 'About OSG',
                routerLink: '/aboutOSG',
                items: [
                    {
                        label: 'Company Outline',
                        img: 'assets/img/compOutLine.jpg',
                        routerLink: '/history'
                    },
                    {
                        label: 'OSG Europe',
                        img: 'assets/img/networks.jpg',
                        routerLink: '/factory'
                    },
                    {
                        label: 'Members',
                        img: 'assets/img/members.jpg',
                        routerLink: '/members'
                    }
                ]
            },
            {
                id: 5,
                label: 'Group Members',
                routerLink: '/map',
                items: [
                    {
                        label: 'WEXO',
                        img: 'assets/img/WEXOLogo.jpg',
                        routerLink: 'members/wexo'
                    },
                    {
                        label: 'SOMTA',
                        img: 'assets/img/SOMTALogo.jpg',
                        routerLink: 'members/somta'
                    },
                    {
                        label: 'BASS GMBH',
                        img: 'assets/img/BASSLogo.jpg',
                        routerLink: 'members/bass'
                    },
                    {
                        label: 'FIUDI',
                        img: 'assets/img/FIUDILogo.jpg',
                        routerLink: 'members/fiudi'
                    },
                    {
                        label: 'NEXAM',
                        img: 'assets/img/NEXAMLogo.jpg',
                        routerLink: 'members/nexam'
                    },
                    {
                        label: 'Vischer & Bolli AG',
                        img: 'assets/img/VISCHERLogo.jpg',
                        routerLink: 'members/vischer-boli-ag'
                    },
                    {
                        label: 'OSG EX-CELL-O',
                        img: 'assets/img/EXCELLOLogo.jpg',
                        routerLink: 'members/osg-ex-cell-o'
                    },
                    {
                        label: 'CONTOUR',
                        img: 'assets/img/CONTOURLogo.jpg',
                        routerLink: 'members/contour'
                    },
                    {
                        label: 'BRUNSWICK Tooling',
                        img: 'assets/img/BRUNSWICKLogo.jpg',
                        routerLink: 'members/brunswick-tooling'
                    }
                ]
            }

        ];


        this.menuSecond = [
            {
                label: 'Products',
                routerLink: '/product',
                column1 : [
                    {
                        label: 'Taps',
                        routerLink: 'product/taps'
                    },
                    {
                        label: 'Drills',
                        routerLink: 'product/drills'
                    },
                    {
                        label: 'EndMills',
                        routerLink: 'product/endmills'
                    }
                ],
                column2: [
                    {
                        label: 'Reamers',
                        routerLink: 'product/reamers'
                    },
                    {
                        label: 'Indexables',
                        routerLink: 'product/indexables'
                    },
                    {
                        label: 'Gauges',
                        routerLink: 'product/gauges'
                    },
                ],
                column3: [
                    {
                        label: 'Cold Forming',
                        routerLink: '/dies'
                    },
                    {
                        label: 'Regrinding',
                        routerLink: '/regrinding'
                    }
                ]
            },
            {
                label: "Literature",
                routerLink: '/catalogs',
                column1 : [
                    {
                        label: 'Main Catalog',
                        routerLink: '/catalogs/main catalog'
                    },
                    {
                        label: 'Taps',
                        routerLink: '/catalogs/taps'
                    },
                    {
                        label: 'Drills',
                        routerLink: '/catalogs/drills'
                    },
                    {
                        label: 'EndMills',
                        routerLink: '/catalogs/end mills'
                    },
                    {
                        label: 'Thread Mills',
                        routerLink: '/catalogs/thread mills'
                    },
                    {
                        label: 'Indexables Drilling',
                        routerLink: '/catalogs/indexables drilling'
                    },
                ],
                column2: [
                    {
                        label: 'Indexables Milling',
                        routerLink: '/catalogs/indexables milling'
                    },
                    {
                        label: 'Reamers',
                        routerLink: '/catalogs/reamers'
                    },
                    {
                        label: 'Gauges',
                        routerLink: '/catalogs/gauges'
                    },
                    {
                        label: 'Rolling Dies',
                        routerLink: '/catalogs/dies'
                    },
                    {
                        label: 'Somta',
                        routerLink: '/catalogs/somta'
                    },
                    {
                        label: 'SHAPE IT',
                        routerLink: '/catalogs/shape it'
                    }
                ],
                column3: [
                    {
                        label: 'Spindle Tooling',
                        routerLink: '/catalogs/spindle tooling'
                    },
                    {
                        label: 'Regrinding',
                        routerLink: '/catalogs/regrinding'
                    },
                    {
                        label: 'Corporate Profile',
                        routerLink: '/catalogs/corporate profile'
                    },
                    {
                        label: 'Industrial Solutions',
                        routerLink: '/catalogs/industrial solutions'
                    }
                ]
            },
            {
                label: 'Industries',
                routerLink: '/industry',
            },
            {
                label: 'About OSG',
                routerLink: '/aboutOSG',
            },
            {
                label: 'Group Members',
                routerLink: '/map',
                column1 : [
                    {
                        label: 'WEXO',
                        routerLink: '/members/wexo'
                    },
                    {
                        label: 'SOMTA',
                        routerLink: '/members/somta'
                    },
                    {
                        label: 'BASS GMBH',
                        routerLink: '/members/bass'
                    }
                ],
                column2: [
                    {
                        label: 'FIUDI SRL',
                        routerLink: '/members/fiudi'
                    },
                    {
                        label: 'NEXAM',
                        routerLink: '/members/nexam'
                    },
                    {
                        label: 'CONTOUR',
                        routerLink: '/members/contour'
                    },

                ],
                column3: [
                    {
                        label: 'OSG EX-CELL-O',
                        routerLink: '/members/osg-ex-cell-o'
                    },
                    {
                        label: 'Vischer & Bolli AG',
                        routerLink: '/members/vischer-boli-ag'
                    },
                    {
                        label: 'Brunswick Tooling',
                        routerLink: '/members/brunswick-tooling'
                    }
                ],
            }
            /*  {
                label: 'Careers',
                routerLink: '',
                column1 : [
                  {
                    label: 'Jobs',
                    routerLink: '/careers'
                  },
                  {
                    label: 'Benefits',
                    routerLink: '/benefits'
                  }
                ],
              } */

        ];


        this.menuOptionsMobile = [
            {
                label: 'Products',
                icon: 'pi pi-file',
                items: [
                    {
                        label: 'Products',
                        icon: 'pi pi-plus',
                        routerLink: '/product'
                    },
                    {
                        label: 'Taps',
                        icon: 'pi pi-plus',
                        routerLink: '/product/taps'
                    },
                    {
                        label: 'Drills',
                        icon: 'pi pi-file',
                        routerLink: '/product/drills'
                    },
                    {
                        label: 'EndMills',
                        icon: 'pi pi-image',
                        routerLink: '/product/endmills',
                    },
                    {
                        label: 'Reamers',
                        icon: 'pi pi-video',
                        routerLink: '/product/reamers'
                    },
                    {
                        label: 'Indexables',
                        icon: 'pi pi-image',
                        routerLink: '/product/indexables'
                    },
                    {
                        label: 'Gauges',
                        icon: 'pi pi-video',
                        routerLink: '/product/gauges'
                    }
                ]
            },
            {
                label: 'literature',
                icon: 'pi pi-file',
                items: [
                    {
                        label: 'Taps',
                        icon: 'pi pi-plus',
                    },
                    {
                        label: 'Drills',
                        icon: 'pi pi-file'
                    },
                    {
                        label: 'EndMills',
                        icon: 'pi pi-image'
                    },
                    {
                        label: 'Reamers',
                        icon: 'pi pi-video'
                    },
                    {
                        label: 'Indexables',
                        icon: 'pi pi-image'
                    },
                    {
                        label: 'Gauges',
                        icon: 'pi pi-video'
                    }
                ]
            },
            {
                label: 'Industries',
                icon: 'pi pi-folder-open'
            },
            {
                label: 'About OSG',
                icon: 'pi pi-print'
            },
            {
                label: 'Group Members',
                icon: 'pi pi-file-edit',
                items: [
                    {
                        label: 'BASS GMBH',
                        routerLink: '/members'
                    },
                    {
                        label: 'BRUNSWICK TOOLING',
                        routerLink: '/brunswick'
                    },
                    {
                        label: 'NEXAM Aircraft',
                        routerLink: '/nexam'
                    },
                    {
                        label: 'FIUDI',
                        routerLink: '/fiudi'
                    },
                    {
                        label: 'OSG EX-CELL-O',
                        routerLink: '/excello'
                    },
                    {
                        label: 'Vischer & Bolli AG',
                        routerLink: '/vischer'
                    },
                    {
                        label: 'SOMTA Tools',
                        routerLink: '/somta'
                    },

                ]
            },

        ];

        this.menuLanguages = [
            {
                label: 'Options',
                items: [
                    {
                        label: 'Refresh',
                        icon: 'pi pi-refresh'
                    },
                    {
                        label: 'Export',
                        icon: 'pi pi-upload'
                    }
                ]
            }
        ];


        this.loginForm = this.formBuilder.group({
            login: ['', [Validators.required, Validators.email]],
            password: ['', [Validators.required, Validators.minLength(3)]]
        });

        this.authService.getCurrentUser().subscribe(data => {
            this.user = data;
        })

        this.authService.isAuthenticatedUser().subscribe(auth => {
            this.isAuthenticated = auth;
        })

    }


    closeDrawer(e: any): void {
        this.drawerRef.close(e);
    }

    onCountrySelected() {
        console.log(this.selectedCountry);
        this.translateService.use(this.selectedCountry.code);
    }

    searchProduct(event: AutoCompleteCompleteEvent) {

        console.log(event);

        event.query = event.query.trim();

        let filtersCateg: Filter_Selected_Categ = new Filter_Selected_Categ("Product", 100, 0);
        let filterSelected: Filter_Selected = new Filter_Selected("sku", [event.query]);
        filtersCateg.filters_Selected.push(filterSelected);

        if(event.query.length >= 4) {
            this.productServices.getProductsBySearch(filtersCateg).subscribe(data => {
                this.suggestionsProduct = data;

                console.log(this.suggestionsProduct);
            })
        } else {
            this.suggestionsProduct = [];
        }
    }


    showDialog() {
        this.visibleDialog = true;
        this.toShowDialog.emit(this.visibleDialog);
    }

    webshop() {

        console.log(this.credential);
        this.visible = !this.visible;

    }



    login() {

        console.log(this.credential);

        this.credential.login = this.loginForm.get('login')?.value;
        this.credential.password = this.loginForm.get('password')?.value;

        console.log(this.credential);


        if (this.loginForm.invalid) {
            return;
        }

        this.userService.loginToGetToken(this.credential).subscribe({
            next: (data) => {
                this.user = data;
                this.authService.loginUser(this.user);
                this.router.navigateByUrl('/profile');
            },
            error: (err) => {

                this.loginError = err.error?.message || 'Login failed. Please try again.';
                console.error('Login error:', err);
            }
        });

    }


    checkProductDetails(product: any) {

        console.log(product);
        if (product) {
            console.log(product.sku);
            this.router.navigate(["product", "search", product.sku]).then(() => {
                window.location.reload();
            });
        }
    }

    displaySearch(event: any) {
        console.log(event);
        this.pop.toggle(event);
    }

    hideSearch() {
        this.pop.hide();
    }

    homePage() {
        this.router.navigate(['/home']);
    }


    chartView() {
        console.log("going to chart view");
        this.router.navigate(['/cart']).then(r => '');
    }

    logOut() {

        this.authService.logoutUser();
        this.router.navigateByUrl('/home');
    }


    downloadMainCatalog() {

        let mainCatalog = {
            name: "OSG Catalog",
            path: "assets/files/CAT-IX-UK-LINKS.pdf"
        }

        this.dataServices.downloadFile(mainCatalog).subscribe((blob) => {
            const a = document.createElement('a');
            const objectUrl = URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
            a.href = objectUrl;
            a.download = mainCatalog.name.replace(/\s*vol\.?\s*\d+/gi, '').replace(/[\\/:*?"<>|]/g, '').trim();
            a.click();
            URL.revokeObjectURL(objectUrl);
        });
    }


    protected readonly onfocus = onfocus;
}



