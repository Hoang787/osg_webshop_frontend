import {Component, OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {HeaderComponent} from '../Pages/app.component.header';
import {FooterComponent} from '../Pages/app.component.footer';
import {ScrollTop} from 'primeng/scrolltop';
import {IndustryService} from '../Services/IndustryService';
import {RouterLink} from '@angular/router';



@Component({
    imports: [CommonModule, HeaderComponent, FooterComponent, ScrollTop, RouterLink],
    selector: 'app-domain',
    styleUrl: './app.component.domain.css',
    templateUrl: './app.component.domain.html'
})
export class DomainComponent implements OnInit {


    industries: any;

    constructor(private industryService: IndustryService) {

    }


    ngOnInit(): void {

        this.getAllIndustry();
    }


    getAllIndustry() {


        this.industryService.getAllIndustry().then(

            (data: any) => {
                this.industries = data;

                console.log(this.industries);
            }
        )

    }

}
