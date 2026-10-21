

import {Component, OnInit} from '@angular/core';
import {HeaderComponent} from '../Pages/app.component.header';
import {FooterComponent} from '../Pages/app.component.footer';
import {CommonModule} from '@angular/common';


@Component({
  imports: [HeaderComponent, FooterComponent, CommonModule],
  selector: 'app-regrindingcontact',
  standalone: true,
  styleUrl: './app.component.regrindcontact.css',
  templateUrl: './app.component.regrindcontact.html'
})
export class RegrindingContactComponent implements OnInit {


  activeButton: string | null = "drills";

  ngOnInit(): void {

  }

}
