import {Component, DestroyRef, ElementRef, HostListener, OnInit, ViewChild} from '@angular/core';
import {CommonModule} from '@angular/common';
import {ScrollTopModule} from 'primeng/scrolltop';
import {HeaderComponent} from '../Pages/app.component.header';
import {FooterComponent} from '../Pages/app.component.footer';
import {IndustryService} from '../Services/IndustryService';
import {map} from 'rxjs';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {ActivatedRoute} from '@angular/router';

@Component({
    imports: [CommonModule, HeaderComponent, FooterComponent, ScrollTopModule],
    selector: 'app-industry',
    standalone:  true,
    styleUrl: './app.component.industry.css',
    templateUrl: './app.component.industry.html',

})
export class IndustryComponent implements OnInit {


    industry: any;
    components: any;
    materials: any;
    paramUrl: any;
    selected: any;

    constructor(private router: ActivatedRoute, private industryService: IndustryService, private destroyRef: DestroyRef) {

        this.router.paramMap
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(params => {
                this.paramUrl = params.get("domain");

                console.log(this.paramUrl);

                this.getEngineByIndustry(this.paramUrl);

            })

    }


    ngOnInit(): void {


    }


    getEngineByIndustry(industry: any) {
        console.log(industry);

        this.industryService.getIndustryByName(industry).then(
            (data: any) => {
                this.industry = data;
                this.components = this.industry?.engines[0].components;
                this.selected = this.industry?.engines[0].name;
                console.log(this.selected);

                console.log(this.components);
                console.log(this.industry);
            }
        )

    }



    viewToolByEngine(engine: any) {

        console.log(engine.name);

        this.selected = engine.name;

        console.log(this.selected);
        this.components = engine.components;
    }





}
