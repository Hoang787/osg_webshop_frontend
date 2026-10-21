
import {Component, OnInit} from '@angular/core';
import {HeaderComponent} from '../Pages/app.component.header';
import {FooterComponent} from '../Pages/app.component.footer';
import {CommonModule} from '@angular/common';
import {ActivatedRoute, Router} from '@angular/router';


@Component({
  imports: [HeaderComponent, FooterComponent, CommonModule],
  selector: 'app-regrinding',
  standalone: true,
  styleUrl: './app.component.regrinding.css',
  templateUrl: './app.component.regrinding.html'
})
export class RegrindingComponent implements OnInit {


  activeButton: string | null = "drills";


    constructor(private router: Router, private route: ActivatedRoute) {
    }

    ngOnInit(): void {

    }

    displayService(event: any) {

       console.log(event);
       const elemEndmills = document.querySelector('#' + 'endmills');
       const elemDrills = document.querySelector('#' + 'drills');
       const elemDies = document.querySelector('#' + 'dies');

      this.activeButton = event;

       if(event == "drills".toLowerCase()) {

          elemDrills?.classList.remove("collapsed");
          elemEndmills?.classList.add("collapsed");
          elemDies?.classList.add("collapsed");
       }
      else if(event == "endmills".toLowerCase()) {

        elemDrills?.classList.add("collapsed");
        elemEndmills?.classList.remove("collapsed");
        elemDies?.classList.add("collapsed");
      } else {

         elemDrills?.classList.add("collapsed");
         elemEndmills?.classList.add("collapsed");
         elemDies?.classList.remove("collapsed");
      }


    }

  contactCS() {

      console.log(this.route.snapshot.url[0].path);
    this.router.navigate(['contact'], {relativeTo: this.route}).then(r => {});
   }


}
