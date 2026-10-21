import {Component, effect, OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {HeaderComponent} from '../Pages/app.component.header';
import {FooterComponent} from '../Pages/app.component.footer';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import {SharedDataService} from '../Services/SharedDataService';
import {CareerService} from "../Services/CareersService";



@Component({
  imports: [CommonModule, HeaderComponent, FooterComponent, RouterLink],
  selector: 'app-offer',
  styleUrl: './app.component.offer.css',
  templateUrl: './app.component.offer.html',
  providers: [SharedDataService]
})
export class OfferComponent implements OnInit  {

  career: any;
  offerId!: string;
  offer: any;

  constructor(private route: ActivatedRoute, private router: Router, private careerService: CareerService, private sharedDataService: SharedDataService) {


  }


  ngOnInit(): void {

    this.offerId = this.route.snapshot.paramMap.get('id')!;
    console.log(this.offerId);


    this.career = this.sharedDataService.getData();
    console.log(this.career);


    this.careerService.getOfferById(this.offerId).then(offer => {

      this.offer = offer;
      console.log(offer);
      console.log(this.offer.whatOffer);


    }).catch(error => {
        console.error('Error:', error);
    });

  }





}
