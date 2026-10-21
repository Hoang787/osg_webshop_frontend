import {Component, OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {HeaderComponent} from '../Pages/app.component.header';
import {FooterComponent} from '../Pages/app.component.footer';
import {Paginator, PaginatorState} from 'primeng/paginator';
import {ActivatedRoute, Router} from '@angular/router';
import {SharedDataService} from '../Services/SharedDataService';
import {CareerService} from "../Services/CareersService";



@Component({
  imports: [CommonModule, HeaderComponent, FooterComponent, Paginator],
  selector: 'app-careers',
  styleUrl: './app.component.careers.css',
  templateUrl: './app.component.careers.html',
  providers: [SharedDataService]
})
export class CareersComponent implements OnInit  {

  rows: number = 5;
  totalRecords: number = 5;
  currentPage: number = 1;
  career: any;

  constructor(private route: ActivatedRoute, private router: Router, private careerService: CareerService, private sharedDataService: SharedDataService) {

  }


  ngOnInit( ): void {

    this.careerService.getCareer("Germany").then(career => {

      this.career = career;
      console.log(career);
      console.log(this.career);

    }).catch(error => {
        console.error('Error:', error);
      }
    )
  }


  onPageChange(event: PaginatorState) {

    this.currentPage = event.page ?? 0;
    console.log(this.currentPage);

    this.rows = event.rows ?? 5;
  }


  toggleValue(offerId: any) {

    console.log("Toggle", this.career)
    this.sharedDataService.setData(this.career);

    this.router.navigate(["offer/" + offerId], { relativeTo : this.route });
  }





}
