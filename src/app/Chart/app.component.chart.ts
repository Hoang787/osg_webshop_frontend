import {Component, effect, inject, OnInit, signal} from '@angular/core';
import {PaginatorModule} from 'primeng/paginator';
import {CommonModule, DatePipe, DecimalPipe} from '@angular/common';
import {MatButtonModule} from '@angular/material/button';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatSelectModule} from '@angular/material/select';
import {FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators} from '@angular/forms';
import {Popover, PopoverModule} from 'primeng/popover';
import {InputTextModule} from 'primeng/inputtext';
import {DataViewModule} from 'primeng/dataview';
import {SelectButtonModule} from 'primeng/selectbutton';
import {ToggleButtonModule} from 'primeng/togglebutton';
import {ConfirmationService, MessageService} from 'primeng/api';
import {FooterComponent} from '../Pages/app.component.footer';
import {HeaderComponent} from '../Pages/app.component.header';
import {Calendar, CalendarModule} from 'primeng/calendar';
import {FloatLabelModule} from 'primeng/floatlabel';
import {DropdownModule} from 'primeng/dropdown';
import {TableModule} from 'primeng/table';
import {CartItem, CartService} from '../Services/CartService';
import {SessionAuthService} from '../Services/SessionAuthService';
import {UserService} from '../Services/UserService';
import {Dialog} from 'primeng/dialog';
import {Button} from 'primeng/button';
import {DatePickerModule} from 'primeng/datepicker';
import {catchError, EMPTY, filter, firstValueFrom, Observable, switchMap, take, tap} from 'rxjs';
import {Toast} from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import {ProductService} from "../Services/ProductService";
import * as XLSX from 'xlsx';
import {ImportLineRequest, ImportLineResult, ParsedFile, ParsedLine} from "../Class/ImportLineResult";
import {ProgressSpinner} from "primeng/progressspinner";






@Component({
    imports: [PaginatorModule, CommonModule, MatButtonModule, MatFormFieldModule, MatSelectModule, ReactiveFormsModule, FormsModule, InputTextModule, DataViewModule, SelectButtonModule, PopoverModule, ToggleButtonModule, FooterComponent, HeaderComponent, CalendarModule, FloatLabelModule, DropdownModule, TableModule, Dialog, Button, DatePickerModule, Toast, ConfirmDialogModule, ProgressSpinner],
    selector: 'app-chart',
    standalone: true,
    styleUrl: './app.component.chart.css',
    templateUrl: './app.component.chart.html',
    providers: [ConfirmationService, MessageService, DatePipe]
})
export class ChartComponent implements OnInit {

    private cartService = inject(CartService);
    EDP_HEADERS = ['edp', 'sku'];
    QTY_HEADERS = ['quantity', 'qty' ];


    minDate: Date = new Date();
    readonly productsOrder = this.cartService.items;

    referenceOrder: any;
    commentOrder: any;

    first = 0;

    total: number = 0;
    subTotal: number = 0;
    shipping: number = 0;

    address: any;
    user: any;
    profile: any;

    loading: boolean = false;
    addressCust: any;
    listAddress: any;
    billingAddress: any;
    shippingAddress?: any;
    transporters: any;

    visibleInfo: boolean = false;
    position: any = "top";
    value: any;

    addressForm: FormGroup;
    countries: any;
    currency: any;


    lines?: any;
    orderFinal?: any;
    selectedAddress?: any;
    shipmentMethod?: any;
    shipmentDate: Date | undefined;


    dragOver = signal(false);
    isDragging: boolean = false;
    MAX_FILE_SIZE = 5 * 1024 * 1024;
    MAX_LINES = 1000;
    ACCEPTED_EXTENSIONS = ['csv', 'xls', 'xlsx'];
    fileName = signal<string | null>(null);


    constructor(private decimalPipe: DecimalPipe, private authService: SessionAuthService, private userService: UserService, private fb: FormBuilder, private messageService: MessageService, private confirmationService: ConfirmationService, private productService: ProductService, private datePipe: DatePipe) {


        this.userService.getCountryLanguage().subscribe(data => {

            this.countries = data;
            console.log(this.countries);
        });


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



    ngOnInit() {


        console.log(this.productsOrder());
        this.calculateTotal();

        this.authService.getCurrentUser().pipe(
            filter(user => !!user),
            take(1),
            tap(user => this.user = user),
            switchMap(user => this.getProfile(user)),
            catchError(err => {
                console.error('Could not load user/profile', err);
                return EMPTY;
            })
        ).subscribe(() => {

            console.log(this.user);

            this.getCustomerAddress();
            this.getTransporters();
        });
    }


    getProfile(user: any): Observable<any> {
        return this.userService.getProfile(user).pipe(
            tap((data: any) => {
                this.profile = data;

                console.log(this.profile);
                this.address = data.address;
            })
        );
    }



    increase(product: CartItem): void {
        this.setQuantity(product, product.quantity + 1);
    }

    decrease(product: CartItem): void {
        this.setQuantity(product, product.quantity - 1);
    }

    onQuantityChange(product: CartItem, event: Event): void {
        const input = event.target as HTMLInputElement;
        this.setQuantity(product, input.valueAsNumber, input);
    }

    private setQuantity(product: CartItem, qty: number, input?: HTMLInputElement): void {

        if (!qty || qty < 1) qty = 1;
        product.quantity = qty;
        if (input) input.value = String(qty);

        let productInfo: any  = {
            item_id:  product.compiere_product_id,
            cust_id:  this.user.cust_id,
            qty: product.quantity,
            currency: "EUR",
            sessionId: this.user.session_id
        }

        console.log(productInfo);

        this.productService.checkProductPrice(productInfo).subscribe({
            next: (data: any) => {

                const newPrice = Number(data?.[0]?.std_unit_pricescg);

                if (!isNaN(newPrice)) {
                    this.cartService.updatePrice(product.sku, product.quantity, newPrice);
                } else {
                    this.cartService.updatePrice(product.sku, product.quantity, Number(product.net_price));
                }

                this.calculateTotal();
            },
            error: (err) => {
                console.error('Price check failed', err);
                this.calculateTotal();
            },
        });
    }


    deleteItem(product: any) {

        this.cartService.remove(product.sku);
        this.calculateTotal();
    }


    clearCart() {

        this.confirmationService.confirm({

            message: 'Do you want to clear the cart?',
            header: 'Delete Confirmation',
            icon: 'pi pi-info-circle',
            acceptButtonStyleClass:"p-button-danger p-button-text",
            rejectButtonStyleClass:"p-button-text p-button-text",
            acceptIcon:"none",
            rejectIcon:"none",

            accept: () => {

                this.cartService.clear();
                this.calculateTotal();
            },
            reject: () => {
                this.messageService.add({ severity: 'error', summary: 'Rejected', detail: "Keep shopping!" });
            }
        });
    }

    calculateTotal() {
        this.subTotal = 0;

        for (const prod of this.productsOrder()) {
            this.subTotal += Number(prod.net_price) * Number(prod.quantity);
        }

        this.total = this.subTotal + this.shipping;
    }



    prepareUser(): any {

        let userInfo: any = {
            cust_id: this.user?.cust_id ? this.user?.cust_id : null,
            session_id: this.user?.session_id ?  this.user?.session_id : null,
            currentPage: null,
            rows: null,
            date_from: null,
            date_to: null,
        }

        return userInfo;
    }


    getCustomerAddress() {

        let addressInfo = this.prepareUser();

        console.log(addressInfo);

        this.loading = true;

        this.userService.getAddress(addressInfo).subscribe(data => {
            this.addressCust = data[0];
            console.log(this.addressCust);
            this.billingAddress = this.addressCust.invoicing_addresses[0];
            this.shippingAddress = this.addressCust.shipping_addresses[0];
            this.listAddress = this.addressCust.shipping_addresses;

            console.log(this.shippingAddress);
            console.log(this.listAddress);
            this.loading = false;
        })
    }

    changeAddress() {

        this.value = 0;
        this.shippingAddress = JSON.parse(<string>localStorage.getItem("shippingAddress"));

        this.selectedAddress = this.shippingAddress?.ref;
        console.log(this.selectedAddress);
        console.log(this.shippingAddress);


        this.visibleInfo = !this.visibleInfo;
    }

    openAddressForm() {

        this.value = 1;
        this.visibleInfo = !this.visibleInfo;
    }

    selectShippingAddress(addressCustomer: any) {

        console.log(addressCustomer);

        this.shippingAddress = addressCustomer;

        console.log(this.shippingAddress);

        localStorage.setItem("shippingAddress", JSON.stringify(this.shippingAddress));
        this.visibleInfo = !this.visibleInfo;
    }


    createAddress() {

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
        this.loading = true;

        console.log('userReactiveForm value', this.addressForm.value);

        this.userService.createModifyAddress(userAddress).subscribe(data => {

            this.loading = false;
            this.visibleInfo = !this.visibleInfo;
        });
    }


    proceedOrder() {

        console.log(this.shipmentDate);
        console.log(this.shipmentMethod);


        if(!this.shipmentMethod || !this.shipmentDate) {
            this.messageService.add({
                severity: 'error',
                summary: 'Rejected',
                detail: "Please select a transporter and shipment date"
            });
        }
        else if( this.productsOrder().length === 0) {
            this.messageService.add({
                severity: 'error',
                summary: 'Rejected',
                detail: "Please select a product to order"
            });
        } else {

            this.confirmationService.confirm({
                message: 'Do you want to proceed?',
                header: 'Confirmation',
                icon: 'pi pi-info-circle',
                rejectLabel: 'Cancel',
                rejectButtonProps: {
                    label: 'Cancel',
                    severity: 'secondary',
                    outlined: true
                },
                acceptButtonProps: {
                    label: 'Proceed',
                    severity: 'danger'
                },

                accept: () => {

                    let products = this.productsOrder().map((item, index) => ({
                        line: (index + 1) * 10,
                        sku: item.sku,
                        item_id: item.compiere_product_id,
                        qty: item.quantity,
                    }));

                    let productsChecker = this.productsOrder().map((item) => ({
                        item_id: item.compiere_product_id,
                        price: item.net_price,
                        qty: item.quantity
                    }));

                    console.log(this.shippingAddress);
                    console.log(this.datePipe.transform(this.shipmentDate, "yyyy-MM-dd"),);
                    console.log(this.shipmentMethod);


                    console.log(this.productsOrder());


                    this.lines = this.productsOrder().map((prod, index) => ({
                        line: (index + 1) * 10,
                        item_id: prod.compiere_product_id,
                        qty: prod.quantity
                    }));


                    this.orderFinal = {
                        "cust_id": this.user?.cust_id,
                        "date": this.datePipe.transform(Date.now(), "yyyy-MM-dd"),
                        "customer_ref": this.referenceOrder,
                        "comments": this.commentOrder,
                        "requested_date": this.datePipe.transform(this.shipmentDate, "yyyy-MM-dd"),
                        "customer": {
                            "shipping_address": this.shippingAddress.ref,
                            "invoicing_address": ""
                        },
                        "freight_carrier": {
                            "shipper_id": this.shipmentMethod.shipper_id
                        },
                        lines: this.lines,
                        "order_id": ""
                    };

                    console.log(this.orderFinal);


                    this.productService.checkAllProductsPrice(productsChecker, this.user).pipe(
                        switchMap((data: any) => {
                            if (!data.success) {

                                console.warn('Price check failed', data);
                                return EMPTY;
                            }
                            return this.cartService.createOrder(this.orderFinal, this.user);
                        }),
                        take(1)
                    ).subscribe({
                        next: (result) => {
                            console.log('Order created', result);
                            this.messageService.add({
                                severity: 'info',
                                summary: 'Confirmed',
                                detail: 'Your order is enregistered'
                            });
                            this.cartService.clear();
                            this.shipmentMethod = null;
                            this.subTotal = 0;
                            this.total = 0;
                        },
                        error: (err) => {
                            console.error('Order flow failed', err);
                        }
                    });

                },
                reject: () => {
                    this.messageService.add({severity: 'error', summary: 'Rejected', detail: 'You have rejected'});
                }
            });
        }

    }


    getTransporters() {

        console.log(this.profile?.address.country_id)

        let userInfo: any = {
            cust_id: this.user?.cust_id,
            session_id: this.user?.session_id,
            country_id: this.profile?.address.country_id
        }

        this.cartService.getTransportersByCountry(userInfo).subscribe(data => {

            this.transporters = data;
            console.log(this.transporters);
        })
    }


    datePickedFromPicker(event: Date) {

        console.log(event);
    }

    dateEnteredManually(event: Date) {

        console.log(event);
    }



    onDragOver(event: DragEvent): void {
        event.preventDefault();
        event.stopPropagation();
        console.log("drag event");
        this.dragOver.set(true);
    }

    onDragLeave(event: DragEvent): void {
        event.preventDefault();
        const box = event.currentTarget as HTMLElement;
        if (!box.contains(event.relatedTarget as Node)) {
            this.dragOver.set(false);
        }
    }

    onDrop(event: DragEvent): void {
        event.preventDefault();
        event.stopPropagation();
        this.dragOver.set(false);
        console.log("drop event");
        const file = event.dataTransfer?.files?.[0];
        if (file) this.processFile(file);
    }

    async onFileSelected(event: Event) {
        const input = event.target as HTMLInputElement;
        const file = input.files?.[0];
        if (!file) return;

        try {
            await this.processFile(file);
        } catch (error) {
            console.error(error);
        } finally {
            input.value = '';
        }
    }


    async processFile(file: File): Promise<void> {

        this.reset();
        let resolved: any;

        const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
        if (!this.ACCEPTED_EXTENSIONS.includes(extension)) {

            this.messageService.add({ severity: 'info', summary: 'Confirmed', detail: 'Only CSV, XLS and XLSX files are accepted.' });
            return;
        }
        if (file.size > this.MAX_FILE_SIZE) {

            this.messageService.add({ severity: 'info', summary: 'Confirmed', detail: 'The file is too large (maximum 5 MB).' });
            return;
        }

        this.fileName.set(file.name);
        console.log(this.fileName());
        this.loading = true;

        try {
            const parsed = await this.parseFile(file);
            if (!parsed.lines.length && !parsed.invalid.length) {

                this.messageService.add({ severity: 'error', summary: 'Rejected', detail: 'No product lines were found in the file.' });
                return;
            }

            console.log(parsed);

            if(parsed.lines.length > 0) {
                this.cartService.resolveImportFile(parsed.lines, this.user).subscribe({
                    next: (data: any[]) => {
                        resolved = data;
                        console.log(resolved);

                        const productsToOrder: any[] = parsed.lines.map(line => {
                            const productPrice = data.find(d => String(d.product_id) === String(line.sku));

                            return {
                                sku: line.sku,
                                compiere_product_id: productPrice.product_id,
                                name: productPrice?.name ?? '',
                                quantity: line.quantity ?? '',
                                stock: productPrice?.stock ?? 0,
                                price: productPrice
                            } as any;
                        });

                        console.log(productsToOrder);
                        for(let prod of productsToOrder) {
                            this.cartService.add(prod, prod.quantity, prod.price);
                        }

                        this.calculateTotal();
                        this.loading = false;
                        this.fileName.set(null);

                    },
                        error: () => {
                        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Could not resolve the imported products.' });
                    }
                });

            }


        /*  const rowsByEdp = new Map(parsed.lines.map(l => [l.edp.toUpperCase(), l.rows]));
            const withRows = resolved.map(r => ({ ...r, rows: rowsByEdp.get(r.edp.toUpperCase()) ?? [] }));   */



        } catch (err: any) {

            this.messageService.add({ severity: 'error', summary: 'Rejected', detail: 'The file could not be imported.' });
            this.fileName.set(null);
        } finally {
            this.loading = false;
        }
    }


    async parseFile(file: File): Promise<ParsedFile> {
        const buffer = await file.arrayBuffer();

        const workbook = XLSX.read(buffer, { type: 'array', raw: false });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];

        if (!sheet) {
            throw new Error('The file contains no sheet.');
        }

        const rows: any[][] = XLSX.utils.sheet_to_json(sheet, { header: 1, blankrows: false, defval: '', raw: false });

        if (!rows.length) {
            throw new Error('The file is empty.');
        }


        console.log("detect columns");

        const { edpCol, qtyCol, startRow } = this.detectColumns(rows);

        const merged = new Map<string, ParsedLine>();
        const invalid: ImportLineResult[] = [];

        for (let i = startRow; i < rows.length; i++) {
            const row = rows[i];
            const rowNumber = i + 1;
            const sku = String(row[edpCol] ?? '').trim();
            const rawQty = String(row[qtyCol] ?? '').trim();

            if (!sku && !rawQty) continue;

            if (!sku) {
                invalid.push(this.invalidLine('', 0, rowNumber, 'EDP is missing'));
                continue;
            }

            const quantity = Number(rawQty.replace(',', '.'));
            if (!rawQty || !Number.isInteger(quantity) || quantity <= 0) {
                invalid.push(this.invalidLine(sku, 0, rowNumber, 'Invalid quantity "${rawQty}"'));
                continue;
            }

            const key = sku.toUpperCase();
            const existing = merged.get(key);
            if (existing) {
                existing.quantity += quantity;
                existing.rows.push(rowNumber);
            } else {
                merged.set(key, { sku, quantity, rows: [rowNumber] });
            }
        }

        if (merged.size > this.MAX_LINES) {
            this.messageService.add({ severity: 'error', summary: 'Rejected', detail: 'The maximum is ' + this.MAX_LINES + ' per file.' });
        }

        return { lines: [...merged.values()], invalid };
    }


    private invalidLine(sku: string, quantity: number, rowNumber: number, message: string): ImportLineResult {
        return {
            sku,
            product: null,
            price: null,
            discount: null,
            netPrice: null,
            quantity,
            stock: null,
            total: null,
            status: 'INVALID',
            message,
            rows: [rowNumber]
        };
    }


    private detectColumns(rows: any[][]): { edpCol: number; qtyCol: number; startRow: number } {

        for (let r = 0; r < Math.min(rows.length, 10); r++) {
            const headers = rows[r].map(c => this.normalize(c));
            const edpCol = headers.findIndex(h => this.EDP_HEADERS.includes(h));
            if (edpCol >= 0) {
                const qtyCol = headers.findIndex(h => this.QTY_HEADERS.includes(h));
                if (qtyCol < 0) {
                    throw new Error('Column "Quantity" was not found in the file.');
                }
                return { edpCol, qtyCol, startRow: r + 1 };
            }
        }

        const first = rows[0];
        if (first.length >= 2 && String(first[0]).trim() && /^\d+$/.test(String(first[1]).trim())) {
            return { edpCol: 0, qtyCol: 1, startRow: 0 };
        }

        this.messageService.add({ severity: 'error', summary: 'Rejected', detail: 'Columns "EDP" and "Quantity" were not found. Download the template to see the expected format.' });
        throw new Error('Columns "EDP" and "Quantity" were not found. Download the template to see the expected format.');
    }


    private normalize(value: unknown): string {
        return String(value ?? '')
            .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .replace(/[^a-z0-9]/g, '');
    }


    downloadTemplate(): void {
        const sheet = XLSX.utils.aoa_to_sheet([
            ['EDP', 'Quantity' ],
            ['1009270' ,2],
            ['1009275' ,5],
        ]);
        sheet['!cols'] = [{ wch: 16 }, { wch: 10 }];

        ['A2', 'A3'].forEach(ref => { if (sheet[ref]) sheet[ref].t = 's'; });
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, sheet, 'Order');
        XLSX.writeFile(workbook, 'order-import-template.xlsx');
    }


    reset(): void {
        this.cartService.clear();
        this.fileName.set(null);
    }


}
