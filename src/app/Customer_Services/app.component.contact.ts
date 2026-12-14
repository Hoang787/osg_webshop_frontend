import {Component, OnInit, ViewChild} from '@angular/core';
import {CommonModule} from '@angular/common';
import {HeaderComponent} from '../Pages/app.component.header';
import {FooterComponent} from '../Pages/app.component.footer';
import {FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators} from '@angular/forms';
import {ContactService} from '../Services/ContactService';
import {BrowserModule} from '@angular/platform-browser';
import {RECAPTCHA_SETTINGS, RecaptchaFormsModule, RecaptchaModule, RecaptchaSettings} from 'ng-recaptcha';
import {UserService} from '../Services/UserService';
import {MessageService} from 'primeng/api';
import {ToastModule} from 'primeng/toast';
import {RippleModule} from 'primeng/ripple';
import {finalize} from 'rxjs';

@Component({
    imports: [CommonModule, HeaderComponent, FooterComponent, ReactiveFormsModule, RecaptchaModule, RecaptchaFormsModule, FormsModule, ToastModule, RippleModule],
    selector: 'app-contact',
    styleUrl: './app.component.contact.css',
    standalone: true,
    templateUrl: './app.component.contact.html',
    providers: [{
        provide: RECAPTCHA_SETTINGS,
        useValue: {
            siteKey: "6LeqhBEuAAAAAGV-NV4GLb14i0z_ic7b3KByBY6h",
        } as RecaptchaSettings,
    }, MessageService]
})
export class ContactComponent implements OnInit  {


    @ViewChild('captcha') captcha!: any;

    contactForm: FormGroup;
    token?: string;
    countries: any;
    isSending = false;


    constructor(private fb: FormBuilder, private contactService: ContactService, private userService: UserService, private messageService: MessageService) {



        this.contactForm = this.fb.group({
            firstName: ['', Validators.required],
            lastName: ['', Validators.required],
            company: ['', Validators.required],
            email: ['', [Validators.required, Validators.email]],
            phone: ['', [Validators.required, Validators.pattern('^[+()0-9]{10,12}$')]],
            street: ['', Validators.required],
            postalCode: ['', Validators.required],
            city: ['', Validators.required],
            country: ['', Validators.required],
            subject: ['', Validators.required],
            message: ['', Validators.required]
        });


        this.userService.getCountryLanguage().subscribe(data => {

            this.countries = data;
            console.log(this.countries);
        })

    }

    ngOnInit(): void {

        this.token = undefined;
    }


    get email() {
        return this.contactForm.controls['email'];
    }

    get phone() {
        return this.contactForm.controls['phone'];
    }

    get message() {
        return this.contactForm.controls['message'];
    }


    customerService(): void {

        if (this.contactForm.invalid) {
            this.contactForm.markAllAsTouched();
            return;
        }

        if (!this.token) {
            this.messageService.add({ severity: 'info', summary: 'Info', detail: 'Please verify the Captcha!' });
            return;
        }

        this.isSending = true;

        this.contactService.sendMailToCS(this.contactForm.value, this.token)
            .pipe(finalize(() => {
                this.isSending = false;
                this.resetCaptcha();
            }))
            .subscribe({
                next: (data: any) => {
                    if (data.success) {
                        this.contactForm.reset();
                        this.messageService.add({ severity: 'success', summary: 'Sent', detail: 'Your message has been sent.' });
                    } else {
                        this.messageService.add({ severity: 'warn', summary: 'Problem to send message, please try again later', detail: data.message });
                    }
                },
                error: (err) => {
                    console.error(err);
                    this.messageService.add({
                        severity: 'error',
                        summary: 'Error',
                        detail: err.error?.message ?? 'Something went wrong, please try again later.'
                    });
                }
            });
    }

    private resetCaptcha(): void {
        this.token = undefined;
        grecaptcha.reset();
    }

}
