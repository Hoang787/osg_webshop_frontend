import {Component, effect, inject, OnInit} from '@angular/core';
import {PaginatorModule} from 'primeng/paginator';
import {CommonModule, DecimalPipe} from '@angular/common';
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
import {filter, switchMap, take, tap} from 'rxjs';
import {Toast} from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';



@Component({
    imports: [PaginatorModule, CommonModule, MatButtonModule, MatFormFieldModule, MatSelectModule, ReactiveFormsModule, FormsModule, InputTextModule, DataViewModule, SelectButtonModule, PopoverModule, ToggleButtonModule, FooterComponent, HeaderComponent, CalendarModule, FloatLabelModule, DropdownModule, TableModule, Dialog, Button, DatePickerModule, Toast, ConfirmDialogModule],
    selector: 'app-chart',
    standalone: true,
    styleUrl: './app.component.chart.css',
    templateUrl: './app.component.chart.html',
    providers: [ConfirmationService, MessageService]
})
export class ChartComponent implements OnInit {

    private cartService = inject(CartService);

    shipmentDate: Date | undefined;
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
    selectedAddress?: any;

    visibleInfo: boolean = false;
    position: any = "top";
    value: any;

    addressForm: FormGroup;
    countries: any;

    transporters: any;
    shipmentMethod: any;
    isDragging: boolean = false;


    constructor(private decimalPipe: DecimalPipe, private authService: SessionAuthService, private userService: UserService, private fb: FormBuilder, private messageService: MessageService, private confirmationService: ConfirmationService) {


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
        ).subscribe(user => {
            this.user = user;
            console.log(this.user);

            this.getProfile(user);
            this.getCustomerAddress();
            this.getTransporters();
        });


    }


    getProfile(user: any) {

        if(user) {
            this.userService.getProfile(user).subscribe(data => {
                this.profile = data;

                console.log(this.profile);
                this.address = this.profile.address;
            })
        } else {
            return;
        }
    }


    decrease(product: CartItem) {

        if (product.quantity > 1) {

            product.quantity -= 1;
            this.cartService.updateQuantity(product.edp, product.quantity);
        }

        this.calculateTotal();
    }

    increase(product: any) {

        product.quantity += 1;
        const finalQty = this.cartService.updateQuantity(product.edp, product.quantity);

        this.calculateTotal();
    }


    onQuantityChange(prod: CartItem, event: Event) {
        const input = event.target as HTMLInputElement;

        if(input.value && input.valueAsNumber < 1) {
            input.value = String(1);
        }

        const finalQty = this.cartService.updateQuantity(prod.edp, input.valueAsNumber);
        input.value = String(finalQty);

        this.calculateTotal();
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
                    this.messageService.add({ severity: 'info', summary: 'Confirmed', detail: 'Record is enregistered' });
                },
                reject: () => {
                    this.messageService.add({ severity: 'error', summary: 'Rejected', detail: 'You have rejected' });
                }
            });

        }
    }


    getTransporters() {

        let userInfo: any = {
            cust_id: this.user?.cust_id,
            session_id: this.user?.session_id,
            country_id: this.profile?.country_id,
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


    onDragOver(event: DragEvent) {
        event.preventDefault();      // required, otherwise drop won't fire
        this.isDragging = true;
    }

    onDrop(event: DragEvent) {
        event.preventDefault();
        this.isDragging = false;
        const file = event.dataTransfer?.files[0];
        if (file) this.handleFile(file);
    }

    handleFile(file: File) {
        const ext = file.name.split('.').pop()?.toLowerCase();
        if (!['csv', 'xls', 'xlsx'].includes(ext!)) {

            return;
        }

    }


}
