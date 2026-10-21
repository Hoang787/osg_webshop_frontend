

import {Component, OnInit} from '@angular/core';
import {HeaderComponent} from '../Pages/app.component.header';
import {FooterComponent} from '../Pages/app.component.footer';
import {CommonModule} from '@angular/common';
import {NgxLiteYoutubeModule} from 'ngx-lite-video';


@Component({
    imports: [HeaderComponent, FooterComponent, CommonModule, NgxLiteYoutubeModule],
    selector: 'app-dies',
    standalone: true,
    styleUrl: './app.component.dies.css',
    templateUrl: './app.component.dies.html'
})
export class DiesComponent implements OnInit {

    video_Id: string = "xScdV8QuMvs";


    constructor() {
    }

    ngOnInit(): void {

    }

}
