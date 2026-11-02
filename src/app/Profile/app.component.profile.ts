

import {Component, DestroyRef, ElementRef, inject, OnInit, ViewChild, viewChild} from '@angular/core';
import {HeaderComponent} from '../Pages/app.component.header';
import {FooterComponent} from '../Pages/app.component.footer';
import {CommonModule, DatePipe} from '@angular/common';
import {Paginator, PaginatorState} from 'primeng/paginator';
import {SessionAuthService} from '../Services/SessionAuthService';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import {UserService} from '../Services/UserService';
import {TabsModule} from 'primeng/tabs';
import {FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators} from '@angular/forms';
import {Table, TableModule} from 'primeng/table';
import {FloatLabelModule } from 'primeng/floatlabel';
import {ProgressSpinner} from 'primeng/progressspinner';
import {Button, ButtonDirective, ButtonIcon} from 'primeng/button';
import {Dialog, DialogModule} from 'primeng/dialog';
import {DatePicker} from 'primeng/datepicker';
import {ExportColumn, ExportService} from '../Services/ExportService';
import {DialogService, DynamicDialogRef} from 'primeng/dynamicdialog';
import {ConfirmationService, MenuItem, MessageService} from 'primeng/api';
import {ConfirmDialogModule} from 'primeng/confirmdialog';
import {Toast} from 'primeng/toast';
import {PanelMenuModule} from 'primeng/panelmenu';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {switchMap, tap} from 'rxjs';


type ProfileTab = 'orders' | 'deliveries' | 'discounts' | 'invoices'
    | 'backorders' | 'offers' | 'address' | 'consignments' | 'wishlist';

const VALID_TABS: ProfileTab[] = ['orders', 'deliveries', 'discounts', 'invoices',
    'backorders', 'offers', 'address', 'consignments', 'wishlist'];


@Component({
    imports: [HeaderComponent, FooterComponent, CommonModule, Paginator, TabsModule, FormsModule, TableModule, FloatLabelModule, ProgressSpinner, ButtonDirective, Button, ReactiveFormsModule, DatePicker, DialogModule, ConfirmDialogModule, Toast, PanelMenuModule, RouterLink],
    selector: 'app-profile',
    standalone: true,
    styleUrl: './app.component.profile.css',
    templateUrl: './app.component.profile.html',
    providers: [DatePipe, DialogService, MessageService, ConfirmationService]
})
export class ProfileComponent implements OnInit {

    @ViewChild('dtOrder') tableOrder!: Table;
    @ViewChild('dtShipment') tableShipment!: Table;
    @ViewChild('dtInvoice') tableInvoice!: Table;
    @ViewChild('dtBackOrder') tableBackOrder!: Table;
    @ViewChild('dtOffer') tableOffer!: Table;

    ref?: DynamicDialogRef;

    searchKey: any;
    loading: boolean = false;
    currentPage: number = 0;
    rows: number = 15;
    totalRecords: number = 0;
    user: any;
    profile: any;
    address: any;
    value: any = 0;

    orders: any;
    listOrders: any;

    deliveries: any;
    listDeliveries: any;

    discounts: any;
    listDiscounts: any;

    invoices: any;
    listInvoices: any;

    backOrders: any;
    listBackOrders: any;

    offers: any;
    listOffers: any;

    addressCust: any;
    tabAddress: any;
    listAddress: any;
    editAddress: any;

    dateTo?: Date;
    dateFrom?: Date;
    maxDate?: Date;
    minDate?: Date;
    activeOption: any;

    userAddress?: any;
    visible: boolean = false;
    addressForm: FormGroup;
    consignmentStock: any;
    products: any;
    productsStock: any;

    orderInfo: any;
    shipmentInfo: any;
    invoiceInfo: any;

    position: any = "top";
    visibleInfo: boolean = false;
    checkInfo: any;
    addressBilling: any;

    activeTab: ProfileTab = 'orders';
    selectedTab: any;


    private exportColumns: ExportColumn<any>[] = [
        { key: 'orderNumber', header: 'Order Number' },
        { key: 'orderRef', header: 'Order Ref' },
        { key: 'date', header: 'Date' },
        { key: 'status', header: 'Status' },
        { key: 'totalExclVat', header: 'Total HVAT excl' },
        { key: 'totalInclVat', header: 'Total VAT incl' },
    ];


    countries?: any;

    menuMobile?: MenuItem[];


    constructor(private authService: SessionAuthService, private route: ActivatedRoute, private router: Router, private userService: UserService, private datePipe: DatePipe, private fb: FormBuilder, private exportService: ExportService, private dialogService: DialogService, private confirmationService: ConfirmationService, private messageService: MessageService, private destroyRef: DestroyRef) {

        this.userService.getCountryLanguage().subscribe(data => {

            this.countries = data;
            console.log(this.countries);
        })

        this.addressForm = this.fb.group({
            addressName: ['', Validators.required],
            companyName: ['', Validators.required],
            street1: ['', Validators.required],
            street2: ['', Validators.required],
            street3: ['', Validators.required],
            city: ['', Validators.required],
            zipCode: ['', Validators.required],
            country: ['', Validators.required]
        });


    }


    ngOnInit(): void {

        this.dateTo = new Date();
        this.maxDate = new Date();
        this.dateFrom = new Date();

        this.dateFrom?.setDate(this.dateTo.getDate());
        this.dateFrom?.setMonth(this.dateTo.getMonth());
        this.dateFrom?.setFullYear(this.dateTo.getFullYear() - 1);

        console.log(this.dateTo);
        console.log(this.dateFrom);

        this.authService.getCurrentUser().pipe(
            tap(user => {
                this.user = user;
                console.log(this.user);
                this.getProfile(user);
            }),
            switchMap(() => this.route.paramMap),
            takeUntilDestroyed(this.destroyRef)
        ).subscribe(params => {
            const tab = params.get('tab') ?? 'orders';
            this.tabLoaders(tab);
        });




        this.menuMobile = [
            {
                label: 'Menu',
                icon: 'pi pi-file',
                items: [
                    {
                        label: 'Order',
                        icon: 'pi pi-file',
                        command: () => {
                            this.getOrdersByUser(0, "orders");
                        }
                    },
                    {
                        label: 'Shipment',
                        icon: 'pi pi-file',
                        command: () => {
                            this.getDeliveriesByUser(0, "delivery");
                        }
                    },
                    {
                        label: 'Discount',
                        icon: 'pi pi-file',
                        command: () => {
                            this.getDiscountByUser(0, "discounts");
                        }
                    },
                    {
                        label: 'Invoice',
                        icon: 'pi pi-file',
                        command: () => {
                            this.getInvoicesByUser(0, "invoices");
                        }
                    },
                    {
                        label: 'BackOrder',
                        icon: 'pi pi-file',
                        command: () => {
                            this.getBackOrdersByUser(0, "backorders");
                        }
                    },
                    {
                        label: 'Offer',
                        icon: 'pi pi-file',
                        command: () => {
                            this.getOffersByUser(0, "offers");
                        }
                    },
                    {
                        label: 'Consignment Stock',
                        icon: 'pi pi-file',
                        command: () => {
                            this.getConsignment(0, "consignment")
                        }
                    },
                    {
                        label: 'Address',
                        icon: 'pi pi-file',
                        command: () => {
                            this.getCustomerAddress(0, "address");
                        }
                    }
                ]
            }
        ];


        /*
           this.route.queryParamMap.subscribe(params => {

             this.selectedTab = Number(params.get('from') ?? 0);
             console.log(this.selectedTab);
           });  */

    }


    private tabLoaders(tab: any) {

        console.log(tab);
        switch (tab) {
            case 'delivery':
                this.getDeliveriesByUser(0, 'delivery')
                break;
            case 'discounts':
                this.getDiscountByUser(0, 'discounts')
                break;
            case 'invoices':
                this.getInvoicesByUser(0, 'invoices')
                break;
            case 'backorders':
                this.getBackOrdersByUser(0, 'backorders')
                break;
            case 'offers':
                this.getOffersByUser(0, 'offers')
                break;
            case 'consignments':
                this.getConsignment(0, 'consignments')
                break;
            case 'address':
                this.getCustomerAddress(0, 'address')
                break;
            default:
                this.getOrdersByUser(0, 'orders')
                break;
        }
    };


    onPageChange(event: PaginatorState, value: any) {

        console.log(value);
        this.currentPage = event.page ?? 0;
        console.log(this.currentPage);
        this.rows = event.rows ?? 20;


        if(value == 0) {
            this.getOrdersByUser(this.currentPage, "orders");
        }

        if(value == 1) {
            this.getDeliveriesByUser(this.currentPage, "delivery");
        }

        if(value == 2) {
            this.getDiscountByUser(this.currentPage, "discounts");
        }

        if(value == 3) {
            this.getInvoicesByUser(this.currentPage, "invoices");
        }

        if(value == 4) {
            this.getBackOrdersByUser(this.currentPage, "backorders");
        }

        if(value == 5) {
            this.getOffersByUser(this.currentPage, "offers");
        }

    }

    logOut() {

        this.authService.logoutUser();
        this.router.navigateByUrl('/home');
    }


    getProfile(user: any) {

        if(user) {
            this.userService.getProfile(user).subscribe(data => {
                this.profile = data;

                console.log(this.profile);
                this.address = this.profile.address;
                this.addressForm.patchValue({country: this.profile.address?.country});
            })
        } else {
            return;
        }
    }


    datePickedFromPicker(event: Date) {

        if(this.value == 0) {

            this.getOrdersByUser(0, "orders");
            this.resetToFirstPage();
        }

        if(this.value == 1) {
            this.getDeliveriesByUser(0, "delivery");
        }

        if(this.value == 3) {
            this.getInvoicesByUser(0, "invoices");
        }

        if(this.value == 4) {
            this.getBackOrdersByUser(0, "backorders");
        }

        if(this.value == 5) {
            this.getOffersByUser(0, "offers");
        }
    }

    dateEnteredManually(event: Date) {

        if(this.value == 0) {
            this.getOrdersByUser(0, "orders");
        }

        if(this.value == 1) {
            this.getDeliveriesByUser(0, "delivery");
        }


        if(this.value == 3) {
            this.getInvoicesByUser(0, "invoices");
        }

        if(this.value == 4) {
            this.getBackOrdersByUser(0, "backorders");
        }

        if(this.value == 5) {
            this.getOffersByUser(0, "offers");
        }

    }



    prepareUser(currentPage: any): any {

        let userInfo: any = {
            cust_id: this.user?.cust_id ? this.user?.cust_id : null,
            session_id: this.user?.session_id ?  this.user?.session_id : null,
            currentPage: currentPage,
            rows: this.rows,
            date_from: this.dateFrom? this.datePipe.transform(this.dateFrom, "yyyy-MM-dd" ) : null,
            date_to: this.dateTo? this.datePipe.transform(this.dateTo, "yyyy-MM-dd" ) : null,
        }

        return userInfo;
    }


    resetToFirstPage(): void {
        this.tableOrder.first = 0;
    }


    getOrdersByUser(currentPage: any, idButton: any) {

        this.activeOption = idButton;
        let orderInfo = this.prepareUser(currentPage);
        this.loading = true;

        this.userService.getOrders(orderInfo).subscribe(data => {
            this.listOrders = data.listData;

            this.orders = this.listOrders;
            this.totalRecords = data.totalRecords;
            this.value = 0;
            this.loading = false;
        });
    }


    getDeliveriesByUser(currentPage: any, idButton: any) {

        this.activeOption = idButton;
        let deliveryInfo: any = this.prepareUser(currentPage);

        this.loading = true;

        this.userService.getDeliveries(deliveryInfo).subscribe(data => {
            this.listDeliveries = data.listData;

            this.deliveries = this.listDeliveries;
            this.totalRecords = data.totalRecords;
            this.value = 1;

            this.loading = false;
        });
    }


    getDiscountByUser(currentPage: any, idButton: any) {

        this.activeOption = idButton;
        let discountInfo: any = this.prepareUser(currentPage);

        this.loading = true;

        this.userService.getDiscounts(discountInfo).subscribe(data  => {
            this.listDiscounts = data.listData;

            this.discounts = this.listDiscounts;
            this.totalRecords = data.totalRecords;
            this.value = 2;

            this.loading = false;
        })
    }


    getInvoicesByUser(currentPage: any, idButton: any) {

        this.activeOption = idButton;
        let userInfo: any = this.prepareUser(currentPage);
        console.log(userInfo);
        this.loading = true;

        this.userService.getInvoices(userInfo).subscribe(data => {
            this.listInvoices = data.listData;

            this.invoices = this.listInvoices;
            this.totalRecords = data.totalRecords;

            console.log(this.invoices);
            console.log(this.listInvoices);
            this.value = 3;

            this.loading = false;
        })
    }


    getBackOrdersByUser(currentPage: any, idButton: any) {

        this.activeOption = idButton;
        let backOrderInfo: any = this.prepareUser(currentPage);

        this.loading = true;

        this.userService.getBackOrders(backOrderInfo).subscribe(data => {
            this.listBackOrders = data.listData;

            this.backOrders = this.listBackOrders;
            this.totalRecords = data.totalRecords;
            this.value = 4;

            this.loading = false;
        })
    }


    getOffersByUser(currentPage: any, idButton: any) {

        this.activeOption = idButton;
        let offerInfo: any = this.prepareUser(currentPage);

        this.loading = true;

        this.userService.getOffers(offerInfo).subscribe(data => {
            this.listOffers = data.listData;

            this.offers = this.listOffers;
            this.totalRecords = data.totalRecords;
            this.value = 5;

            this.loading = false;
        })
    }



    getCustomerAddress(currentPage: any, idButton: any) {

        this.activeOption = idButton;
        let addressInfo = this.prepareUser(currentPage);

        console.log(addressInfo);

        this.loading = true;

        this.userService.getAddress(addressInfo).subscribe(data => {
            this.addressCust = data[0];
            this.listAddress = this.addressCust.shipping_addresses;
            this.tabAddress = this.listAddress;

            console.log(this.addressCust);
            console.log(this.tabAddress);
            this.value = 7;
            this.loading = false;
        })
    }


    getConsignment(currentPage: any, idButton: any) {

        console.log(currentPage);
        console.log(idButton);
        this.activeOption = idButton;

        let userInfo: any = {
            cust_id: this.user.cust_id,
            login: "Webshop2026",
            password: "WebShop2026!"
        };

        this.loading = true;

        this.userService.getConsignmentStock(userInfo).subscribe(data=> {

            this.consignmentStock = data;
            console.log(this.consignmentStock);
            this.products = this.consignmentStock.products;
            console.log(this.products.length);
            this.productsStock = this.products;
            this.totalRecords = this.products.length;
            this.value = 6;

            this.loading = false;
        });

    }




    searchOrder(event: any) {

        let keySearch = event.target.value;

        console.log(keySearch);
        console.log(this.listOrders);

        if(keySearch !== "") {
            this.orders = this.listOrders.filter((orderData: any) =>
                orderData.order_number.toLowerCase().includes(keySearch.toLowerCase())
            );
        } else {
            this.orders = this.listOrders;
        }

    }



    searchDelivery(event: any) {

        let keySearch = event.target.value;

        console.log(keySearch);
        console.log(this.listDeliveries);
        if(keySearch !== "") {
            this.deliveries = this.listDeliveries.filter((orderData: any) =>
                orderData.shipment_number.toLowerCase().includes(keySearch.toLowerCase())
            );
        } else {
            this.deliveries = this.listDeliveries;
        }

    }



    searchDiscount(event: any) {

        let keySearch = event.target.value;

        console.log(keySearch);
        console.log(this.listDiscounts);
        if(keySearch !== "") {
            this.discounts = this.listDiscounts.filter((orderData: any): any => {
                return (
                    orderData.item?.description?.toLowerCase().includes(keySearch.toLowerCase()) ||
                    orderData.product_category?.product_category?.toLowerCase().includes(keySearch.toLowerCase())
                );
            });
        } else {
            this.discounts = this.listDiscounts;
        }

    }



    searchInvoice(event: any) {

        let keySearch = event.target.value;

        console.log(keySearch);
        console.log(this.listInvoices);
        if(keySearch !== "") {
            this.invoices = this.listInvoices.filter((orderData: any) =>
                orderData.invoice_number.toLowerCase().includes(keySearch.toLowerCase())
            );
        } else {
            this.invoices = this.listInvoices;
        }

    }

    searchBackOrder(event: any) {

        let keySearch: any = event.target.value;

        console.log(keySearch);
        console.log(this.listBackOrders);
        if(keySearch !== "") {
            this.backOrders = this.listBackOrders.filter((orderData: any) =>
                orderData.order.customer_ref.toLowerCase().includes(keySearch.toLowerCase())
            );
        } else {
            this.backOrders = this.listBackOrders;
        }
    }


    searchOffer(event: any) {

        let keySearch: any = event.target.value;

        console.log(keySearch);
        console.log(this.listOffers);
        if(keySearch !== "") {
            this.offers = this.listOffers.filter((orderData: any) =>
                orderData.order_number.toLowerCase().includes(keySearch.toLowerCase())
            );
        } else {
            this.offers = this.listOffers;
        }
    }


    searchAddress(event: any) {

        let keySearch: any = event.target.value;

        console.log(keySearch);
        console.log(this.addressCust);

        if (keySearch !== "") {
            this.tabAddress = this.listAddress.filter((addressData: any) =>
                addressData.name2.toLowerCase().includes(keySearch.toLowerCase())
            );
        } else {
            this.tabAddress = this.listAddress;
        }
    }


    searchConsignmentStock(event: any) {

        console.log(event.target.value);
        let keySearch: any = event.target.value;

        if (keySearch !== "") {
            this.productsStock = this.products.filter((prod: any) =>
                prod.product_info?.gen?.product_category_name.toLowerCase().includes(keySearch.toLowerCase())
            );
        } else {
            this.productsStock = this.products;
        }
    }



    modifyAddress(addressInfo: any) {

        console.log(addressInfo);

        this.addressForm.patchValue({ addressName: addressInfo.name });
        this.addressForm.patchValue({ companyName: addressInfo.name2 });
        this.addressForm.patchValue({ zipCode: addressInfo?.address.zipCode });
        this.addressForm.patchValue({ city: addressInfo?.address.city });

        const match = this.countries.find((c: any) => c.countryName === addressInfo?.address.country);
        this.addressForm.patchValue({ country: match?.countryCode ?? '' });

        this.addressForm.patchValue({ street1: addressInfo?.address.street[0] });
        this.addressForm.patchValue({ street2: addressInfo?.address.street[1] });
        this.addressForm.patchValue({ street3: addressInfo?.address.street[2] });

        this.visible = true;

    }



    createModifyAddress() {

        let userAddress: any = {
            sessionId: this.user?.session_id,
            partnerAddress: {
                cust_id: this.user?.cust_id,
                ref: null,
                name: this.addressForm.value.addressName ? this.addressForm.value.addressName : null,
                name2: this.addressForm.value.companyName ? this.addressForm.value.companyName : null,
                address:  {
                    zipCode: this.addressForm.value.zipCode,
                    city: this.addressForm.value.city,
                    country: this.addressForm.value.country,
                    street: [
                        this.addressForm.value.street1 ? this.addressForm.value.street1 : null,
                        this.addressForm.value.street2 ? this.addressForm.value.street2 : null,
                        this.addressForm.value.street3 ? this.addressForm.value.street3 : null,
                    ]
                }
            }
        }

        console.log(userAddress);

        this.visible = false;
        this.loading = true;

        console.log('userReactiveForm value', this.addressForm.value);

        this.userService.createModifyAddress(userAddress).subscribe(data => {

            this.loading = false;
        });
    }


    openAddressForm() {
        this.addressForm.reset();

        console.log(this.addressCust);
        const match = this.countries.find((c: any) => c.countryName === this.addressCust.address.country);
        this.addressForm.patchValue({ country: match?.countryCode ?? '' });
        this.visible = !this.visible;
    }


    downloadPDF(order: any, category: any) {

        console.log(order);

        let userOrder: any = {
            sessionId: this.user?.session_id,
            orderId: category == 'order' ? order?.order_id : null,
            shipmentId: category == 'shipment' ? order?.shipment_id : null,
            invoiceId:  category == 'invoice' ? order?.invoice_id : null,
            offerId: category == 'offer' ? order?.order_id : null
        }

        this.loading = true;

        this.userService.downloadInvoicePdf(userOrder).subscribe(blob => {
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = category + ".pdf";
            a.click();
            window.URL.revokeObjectURL(url);
            this.loading = false;
        });
    }



    private getRows(section: any): any[] {

        console.log(section);
        let source: any[] = [];

        if(section == 0) {

            console.log("Im in order section");

            source = (this.tableOrder.filteredValue ?? this.tableOrder.value ?? []) as any[];

            console.log(source);

            source = source.map(o => ({
                orderNumber: o.order_number,
                orderRef: o.customer_ref,
                date: this.datePipe.transform(o.date, 'dd/MM/yyyy') ?? '',
                status: o.status,
                totalExclVat: o.hvat_amount,
                totalInclVat: o.total_amount
            }));

        } else if (section == 1) {

            source = (this.tableShipment.filteredValue ?? this.tableShipment.value ?? []) as any[];

            source = source.map(o => ({
                documentNumber: o.shipment_number,
                orderRef: o.order_reference,
                invoiceNumber: o.invoices[0]?.invoice_number,
                date: this.datePipe.transform(o.date, 'dd/MM/yyyy') ?? '',
                status: o.status,
                package: o.packages[0]?.info,
            }));

        } else if (section == 3) {

            source = (this.tableInvoice.filteredValue ?? this.tableInvoice.value ?? []) as any[];

            source = source.map(o => ({
                invoiceNumber: o.invoice_number,
                date: this.datePipe.transform(o.date, 'dd/MM/yyyy') ?? '',
                totalExclVat: o.total_base_amount,
                totalInclVat: o.total_amount,
                status: o.status,
            }));

        } else if (section == 4) {

            source = (this.tableBackOrder.filteredValue ?? this.tableBackOrder.value ?? []) as any[];

            source = source.map(o => ({
                orderNumber: o.order.customer_ref,
                line: o.line.line,
                itemRef: o.line.item_id,
                description: o.line.item_full.description,
                qtyOrdered: o.line.qty_ordered,
                qtyDelivered: o.line.qty_delivered,
                qtyReserved: o.line.qty_reserved,
                datePromised: o.line.date_promised,
                datePromisedWeb: o.date_promised_web
            }));

        } else {

            source = (this.tableOffer.filteredValue ?? this.tableOffer.value ?? []) as any[];

            source = source.map(o => ({
                quotationNumber: o.order_number,
                quotationRef: o.order_id,
                date: o.date,
                status: o.status,
                validUntil: '',
                totalExclVat: o.hvat_amount,
                totalInclVat: o.total_amount
            }));

        }

        console.log(source);
        return source;
    }


    private getColumns(section: any): ExportColumn<any>[]   {

        let source: ExportColumn<any>[];

        if(section == 0) {

            source = [
                { key: 'orderNumber', header: 'Order Number' },
                { key: 'orderRef', header: 'Order Ref' },
                { key: 'date', header: 'Date' },
                { key: 'status', header: 'Status' },
                { key: 'totalExclVat', header: 'Total VAT excl' },
                { key: 'totalInclVat', header: 'Total VAT incl' },
            ];

        } else if (section == 1) {

            source = [
                { key: 'documentNumber', header: 'Document Number' },
                { key: 'orderRef', header: 'Order Ref' },
                { key: 'invoiceNumber', header: 'Invoice Number' },
                { key: 'date', header: 'Date' },
                { key: 'status', header: 'Status' },
                { key: 'package', header: 'Package' }
            ];

        } else if (section == 3) {

            source = [
                { key: 'invoiceNumber', header: 'Invoice Number' },
                { key: 'date', header: 'Date' },
                { key: 'totalExclVat', header: 'Total VAT excl' },
                { key: 'totalInclVat', header: 'Total VAT incl' },
                { key: 'status', header: 'Status' },
            ];

        } else if (section == 4) {

            source = [
                { key: 'orderNumber', header: 'Order Number' },
                { key: 'line', header: 'Line' },
                { key: 'itemRef', header: 'Item Ref' },
                { key: 'description', header: 'Description' },
                { key: 'qtyOrdered', header: 'Qty Ordered' },
                { key: 'qtyDelivered', header: 'Qty Delivered' },
                { key: 'qtyReserved', header: 'Qty Reserved' },
                { key: 'datePromised', header: 'Date Promised' },
                { key: 'datePromisedWeb', header: 'Date Previous Promised' }
            ];

        } else {

            source = [
                { key: 'quotationNumber', header: 'Quotation Number' },
                { key: 'quotationRef', header: 'Quotation Ref Nr' },
                { key: 'date', header: 'Date' },
                { key: 'status', header: 'Status' },
                { key: 'validUntil', header: 'Valid Until' },
                { key: 'totalExclVat', header: 'Total VAT excl' },
                { key: 'totalInclVat', header: 'Total VAT incl' },
            ];

        }

        return source;

    }



    private fileName(section: any): string {

        let date = this.datePipe.transform(new Date(), 'yyyy-MM-dd');
        let fileName: any;

        switch (section) {
            case 0:   fileName = `Orders_${date}`;     break;
            case 3:   fileName = `Invoices_${date}`;   break;
            case 4:   fileName = `BackOrders_${date}`; break;
            case 5:   fileName = `Offer_${date}`;      break;
            case 1:   fileName = `Shipment_${date}`;   break;
            default:  fileName = `Export_${date}`;
        }

        return fileName;
    }



    exportFileByType(format: any, section: any) {


        console.log(format);
        console.log(section);
        const rows = this.getRows(section);
        const columns = this.getColumns(section);
        const name = this.fileName(section);

        console.log(rows);
        console.log(columns);

        switch (format) {
            case 'csv': this.exportService.exportToCsv(rows, columns, name); break;
            case 'xls': this.exportService.exportToXls(rows, columns, name, 'Orders'); break;
            case 'xml': this.exportService.exportToXml(rows, columns, name, 'orders', 'order'); break;
        }

    }


    getOrderInfo(order: any) {

        console.log(order);
        this.userService.getOrderInfo(this.user.session_id, order.order_id).subscribe(data => {
            this.orderInfo = data;

            console.log(this.orderInfo);
            this.checkInfo = 0;
            this.visibleInfo = true;
        })
    }


    getShipmentInfo(shipment: any) {

        console.log(shipment);
        this.userService.getshipmentInfo(this.user.session_id, shipment.shipment_id).subscribe(data => {
            this.shipmentInfo = data;

            console.log(this.shipmentInfo);
            this.checkInfo = 1;
            this.visibleInfo = true;
        })
    }


    getInvoiceInfo(invoice: any) {

        console.log(invoice);
        this.userService.getInvoiceInfo(this.user.session_id, invoice.invoice_id).subscribe(data => {
            this.invoiceInfo = data;

            this.addressBilling = this.invoiceInfo?.customer?.invoicing_address?.address;

            console.log(this.invoiceInfo);
            console.log(this.addressBilling);
            this.checkInfo = 2;
            this.visibleInfo = true;
        })
    }



    confirmDelete(address: any) {

        console.log(address);

        let userAddress: any = {
            sessionId: this.user?.session_id,
            partnerAddress: {
                cust_id: null,
                ref: address.ref,
                name: null,
                name2: null,
                address: null
            }
        }

        console.log(userAddress);

        this.confirmationService.confirm({

            message: 'Do you want to delete this address?',
            header: 'Delete Confirmation',
            icon: 'pi pi-info-circle',
            acceptButtonStyleClass:"p-button-danger p-button-text",
            rejectButtonStyleClass:"p-button-text p-button-text",
            acceptIcon:"none",
            rejectIcon:"none",



            accept: () => {

                this.loading = true;
                this.userService.deleteAddress(userAddress).subscribe(data => {

                    if(data.status == "success") {
                        this.loading = false;
                        this.listAddress = this.listAddress.filter((a: any) =>
                            a.ref !== userAddress.partnerAddress.ref
                        );
                        this.messageService.add({ severity: 'info', summary: 'Confirmed', detail: "Address deleted" });
                    }
                });
            },
            reject: () => {
                this.messageService.add({ severity: 'error', summary: 'Rejected', detail: "An error during the process, please try again" });
            }
        });
    }




}
