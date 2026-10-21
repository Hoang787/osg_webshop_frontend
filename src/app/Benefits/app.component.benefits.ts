

import {Component, OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {HeaderComponent} from '../Pages/app.component.header';
import {FooterComponent} from '../Pages/app.component.footer';


@Component({
  imports: [CommonModule, HeaderComponent, FooterComponent],
  selector: 'app-benefits',
  styleUrl: './app.component.benefits.css',
  templateUrl: './app.component.benefits.html'
})
export class BenefitsComponent implements OnInit  {



  constructor() {
  }


  ngOnInit(): void {

  }




}
