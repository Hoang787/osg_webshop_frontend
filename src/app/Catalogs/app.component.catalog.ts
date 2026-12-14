import {
    Component,
    computed,
    DestroyRef,
    ElementRef,
    HostListener,
    OnInit,
    Renderer2,
    signal,
    ViewChild
} from '@angular/core';
import {CommonModule} from '@angular/common';
import {HttpClient} from '@angular/common/http';
import {PaginatorModule, PaginatorState} from 'primeng/paginator';
import {NgxDocViewerModule} from 'ngx-doc-viewer';
import {HeaderComponent} from '../Pages/app.component.header';
import {FooterComponent} from '../Pages/app.component.footer';
import {DataService} from '../Services/DataService';
import {MenuItem} from 'primeng/api';
import {ActivatedRoute, Router} from '@angular/router';
import {ScrollTop} from 'primeng/scrolltop';
import {CatalogService} from '../Services/CatalogService';
import {combineLatest, from, map} from "rxjs";
import {takeUntilDestroyed} from "@angular/core/rxjs-interop";



@Component({
  imports: [CommonModule, PaginatorModule, HeaderComponent, FooterComponent, NgxDocViewerModule, ScrollTop],
  selector: 'app-catalogue',
  standalone: true,
  styleUrl: './app.component.catalog.css',
  templateUrl: './app.component.catalog.html'
})
export class CatalogComponent implements OnInit {

  @ViewChild('pdfViewer') pdfViewer!: ElementRef;
  @ViewChild('panelVideo') videoViewer!: ElementRef;
  @ViewChild('indexablesSub') subMenuIndex!: ElementRef;

  items: MenuItem[] | undefined;
  catalogs: any;
  currentPage: number = 0;
  first: number = 0;
  rows: number = 2;
  tableDisplay: any[] = [];
  totalRecords: number = 0;

  sourcePDF: string = '../assets/files/DentalSolutions.pdf';
  datafile!: Uint8Array;
  blobfile!: Blob;
  showing: boolean = false;
  selected: any;
  showVideo: boolean = false;

  menuMobile = [
    {
      label: 'Catalogs',
      icon: 'pi pi-book',
      items: [
        {
          label: 'Documents',
          icon: 'pi pi-file',
          items: [
            {
              label: 'Invoices',
              icon: 'pi pi-file-pdf',
              items: [
                {
                  label: 'Pending',
                  icon: 'pi pi-stop'
                },
                {
                  label: 'Paid',
                  icon: 'pi pi-check-circle'
                }
              ]
            },
            {
              label: 'Clients',
              icon: 'pi pi-users'
            }
          ]
        },
        {
          label: 'Images',
          icon: 'pi pi-image',
          items: [
            {
              label: 'Logos',
              icon: 'pi pi-image'
            }
          ]
        }
      ]
    }
    ]

    param: any;
  search = signal('');
  selectedCategory = signal<string | null>('main');
  page = signal(1);
  pageSize: number = 5;


  constructor(private renderer: Renderer2, private destroyRef: DestroyRef, private dataServices: DataService, private elementRef: ElementRef, private router: Router, private activateroute: ActivatedRoute, private catalogService: CatalogService) {

      combineLatest([

          this.activateroute.paramMap.pipe(map(p => p.get('category') ?? 'main catalog'))
      ])
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe((param: any) => {
              this.param = param[0];
              console.log(this.param);

              this.getCatalogByCateg(this.param);

          });

  }


  ngOnInit(): void {

  }



  async getPDFBlob(): Promise<File> {
    const pdfFile = await fetch(this.sourcePDF);
    const buffer = await pdfFile.arrayBuffer();
    return new File([buffer],  "DentalSolutions"  , { type: pdfFile.type });
  }



  openVideo(event: any) {
    console.log(event);
    this.showVideo = true;
  }

  closeVideo() {
    this.showVideo = false;
  }


  async viewPdf(event: any) {

    console.log(event);
    const file =  this.getPDFBlob();

    console.log(file);

    if(file) {
      (await file).arrayBuffer().then(buff => {
        this.datafile = new Uint8Array(buff);
      });
    }
    this.showing = true;
  }

  closePDF() {
    this.showing = false;
  }


    downloadPdf(event: any) {

        console.log(event);
        this.dataServices.downloadFile(event).subscribe((blob) => {
            const a = document.createElement('a');
            const objectUrl = URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
            a.href = objectUrl;
            a.download = event.name.replace(/\s*vol\.?\s*\d+/gi, '').replace(/[\\/:*?"<>|]/g, '').trim();
            a.click();
            URL.revokeObjectURL(objectUrl);
        });
    }


  onPageChange(event: PaginatorState) {
    console.log(event.page);
    this.first = event.first ?? 0;
    this.currentPage = event.page ?? 0;
    this.rows = event.rows ?? 5;
    this.getData(this.currentPage, this.rows);
  }


  getData(currentPage: number, pageSize: number) {
    this.tableDisplay = this.catalogs.slice(currentPage * pageSize, (currentPage + 1) * pageSize);
  }


  @HostListener('document:click', ['$event']) onDocumentClick(event: Event) {
     if(this.videoViewer && !this.videoViewer.nativeElement.contains(event.target)) {

     }
     if(this.pdfViewer && !this.pdfViewer.nativeElement.contains(event.target)) {
        this.showing = false;
     }
  }


  getCatalogByCateg(category: string) {

    this.selected = category.toLowerCase();
    this.totalRecords = 0;
    this.currentPage = 0;
    this.first = 0;


    this.catalogService.getCatalogByCateg(category).subscribe((data) => {
         this.catalogs = data;
         this.totalRecords = this.catalogs.length;

         this.getData(0,5);
         console.log(this.catalogs);
         console.log(this.selected);
     })
  }


    getCategory(category: string) {
        this.router.navigate(['/catalogs', category]);
    }



  onSearch(event: any) {
    this.search.set(event.target.value);

    this.tableDisplay = [];

    if(this.search().length > 0) {
      this.catalogService.searchCatalogByName(this.search()).subscribe((data) => {

        this.tableDisplay = data;
        this.selected = null;
        this.totalRecords = this.tableDisplay.length;
      })
    } else {
      this.getCatalogByCateg("Main Catalog");
    }
  }


    toURL = (s: string) => {
        return s.toLowerCase().replace(/&/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    }


}
