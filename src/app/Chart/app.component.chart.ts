import {Component, effect, inject, OnInit} from '@angular/core';
import {PaginatorModule} from 'primeng/paginator';
import {CommonModule} from '@angular/common';
import {MatButtonModule} from '@angular/material/button';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatSelectModule} from '@angular/material/select';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {Popover, PopoverModule} from 'primeng/popover';
import {InputTextModule} from 'primeng/inputtext';
import {DataViewModule} from 'primeng/dataview';
import {SelectButtonModule} from 'primeng/selectbutton';
import {ToggleButtonModule} from 'primeng/togglebutton';
import {MessageService} from 'primeng/api';
import {FooterComponent} from '../Pages/app.component.footer';
import {HeaderComponent} from '../Pages/app.component.header';
import {Calendar, CalendarModule} from 'primeng/calendar';
import {FloatLabelModule} from 'primeng/floatlabel';
import {DropdownModule} from 'primeng/dropdown';
import {TableModule} from 'primeng/table';
import {CartItem, CartService} from '../Services/CartService';




interface City {
  name: string;
  code: string;
}


@Component({
  imports: [PaginatorModule, CommonModule, MatButtonModule, MatFormFieldModule, MatSelectModule, ReactiveFormsModule, FormsModule, InputTextModule, DataViewModule, SelectButtonModule, PopoverModule, ToggleButtonModule, FooterComponent, HeaderComponent, CalendarModule, FloatLabelModule, DropdownModule, TableModule],
  selector: 'app-chart',
  standalone: true,
  styleUrl: './app.component.chart.css',
  templateUrl: './app.component.chart.html',
  providers: [MessageService]
})
export class ChartComponent implements OnInit {

  private cartService = inject(CartService);

    dateDelivery: Date | undefined;
    transporters: City[] | undefined;
    readonly productsOrder = this.cartService.items;


    selectedCity: City | undefined;
    selectedTransporter: any;
    commentOrder: any;

    first = 0;

    constructor() {


    }



    ngOnInit() {
        this.transporters = [
          { name: 'New York', code: 'NY' },
          { name: 'Rome', code: 'RM' },
          { name: 'London', code: 'LDN' },
          { name: 'Istanbul', code: 'IST' },
          { name: 'Paris', code: 'PRS' }
      ];

        console.log(this.productsOrder);
    }



  decrease(product: CartItem) {

    if (product.quantity > 1) {

      product.quantity -= 1;
      this.cartService.updateQuantity(product.edp, product.quantity);
    }
  }

  increase(product: any) {

      product.quantity += 1;
      const finalQty = this.cartService.updateQuantity(product.edp, product.quantity);
  }


  onQuantityChange(prod: CartItem, event: Event) {
    const input = event.target as HTMLInputElement;

    if(input.value && input.valueAsNumber < 1) {
       input.value = String(1);
    }

    const finalQty = this.cartService.updateQuantity(prod.edp, input.valueAsNumber);
    input.value = String(finalQty);
  }


  deleteItem(product: any) {

      this.cartService.remove(product.sku);
  }


  clearCart() {
      this.cartService.clear();

  }

}
