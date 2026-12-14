
import {Component, DestroyRef, OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {HeaderComponent} from '../Pages/app.component.header';
import {FooterComponent} from '../Pages/app.component.footer';
import {ActivatedRoute, Router} from '@angular/router';
import {FactoriesService} from '../Services/FactoriesService';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {combineLatest, from, map, switchMap, tap} from 'rxjs';


@Component({
    imports: [CommonModule, HeaderComponent, FooterComponent],
    selector: 'app-domain',
    styleUrl: './app.component.member.css',
    templateUrl: './app.component.member.html'
})
export class MemberComponent implements OnInit {


    members: any;
    member: any;
    param: any;

    constructor(private router: ActivatedRoute, private factoriesService: FactoriesService, private destroyRef: DestroyRef) {


        combineLatest([
            from(this.factoriesService.getAllMembers()),
            this.router.paramMap.pipe(map(p => p.get('member') ?? 'wexo'))
        ])
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(([members, param]: [any, string]) => {
                this.members = members;
                this.param = param;
                this.member = members.find((m: any) => this.toURL(m.name) === this.toURL(this.param.toLowerCase()));
                console.log(param, this.member);
            });

    }


    ngOnInit(): void {


    }


    getAllMembers() {

        this.factoriesService.getAllMembers().then(
            (data: any) => {
                this.members = data;
                this.member = this.members[0];

                console.log(this.members);
                console.log(this.member);
            }
        )
    }


    viewMember(member: any) {

        this.member = member
    }

    toURL = (s: string) => {
        return s.toLowerCase().replace(/&/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    }

}
