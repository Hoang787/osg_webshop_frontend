
import {Component, DestroyRef, OnInit} from '@angular/core';
import {ActivatedRoute, RouterLink} from '@angular/router';
import {HeaderComponent} from "../Pages/app.component.header";
import {FooterComponent} from "../Pages/app.component.footer";
import {FactoriesService} from "../Services/FactoriesService";

@Component({
    selector: 'app-history',
    standalone: true,
    imports: [HeaderComponent, FooterComponent],
    templateUrl: './app.component.company.html',
    styleUrl: './app.component.company.css',
})
export class CompanyComponent implements OnInit  {




    branches = [
        { title: 'History', items: [
                { year: '1938', text: 'Taps and dies, the first OSG products' },
                { year: '1942', text: 'Started the manufacturing and sales of screw gauges' },
                { year: '1956', text: 'Started the manufacturing and sales of rolling dies' },
            ],
            linkToOSG: 'https://www.osg.co.jp/en/about_us/company/history.html'
        },
        { title: 'Vision', items: [
                {
                    year: '',
                    text: 'Customer communication is at the heart of the OSG brand. OSG anticipates, listens and actively reacts to market needs with its assured innovative technological know-how, exceptional services, out-of-the-box thinking and total solution capability.'
                }
            ],
            linkToOSG: 'https://www.osg.co.jp/en/about_us/company/message.html'
        },
        { title: 'Philosophy', items: [
                {
                    year: '',
                    text: 'As a comprehensive cutting tool manufacturer, we make products that at a fundamental level contribute to enhancing people\'s quality of life. ' +
                        'Through continuous growth, we have established a production, sales and technical support network spanning 35 countries.'
                }
            ],
            linkToOSG: 'https://www.osg.co.jp/en/about_us/company/philosophy.html'
        },
        { title: 'Profile', items: [
                {
                    year: '',
                    text: 'Manufacture and sales of cutting tools, rolling dies, gauges, machine tools and machine parts; import and sales of tools.'
                },
            ],
            linkToOSG: 'https://www.osg.co.jp/en/about_us/company/profile.html'
        },
        { title: 'Leadership', items: [
                {
                    year: '',
                    text: 'OSG is a company which operates with an audit committee and has segregated clearly the president and directors from business execution.' +
                        'Ultimate authority over business executions rest with officers including chief executive officer.'
                }
            ],
            linkToOSG: 'https://www.osg.co.jp/en/about_us/company/officer.html'
        },
        { title: 'Business', items: [
                {
                    year: '',
                    text: 'OSG controls a leading share of the world\'s machining tools such as taps, drills, end mills and dies. ' +
                        'Improving quality, accuracy and efficiency are major concerns when engaging in machining work in the manufacturing industry.'
                }
            ],
            linkToOSG: 'https://www.osg.co.jp/en/about_us/company/business.html'
        }
    ];


    constructor() {

    }



    ngOnInit(): void {

    }




}